import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  DEFAULT_USER_SETTINGS,
  DEMO_SEED_USERS,
  INITIAL_ISSUES,
  INITIAL_PROFILE,
} from '../data/mockData'
import { hashDemoPassword } from '../utils/authCrypto'
import { generateIssueCode } from '../utils/formatters'
import { isSupabaseConfigured, supabase } from '../utils/supabaseClient'
import type {
  AuthUser,
  CampusIssue,
  IssueCategory,
  IssuePriority,
  IssueStatus,
  TimelineEvent,
  ToastItem,
  UserRole,
  UserSettings,
} from '../utils/types'

const STORAGE_KEY_ISSUES = 'bloop_demo_issues_v2'
const STORAGE_KEY_USERS = 'bloop_demo_users_v2'
const STORAGE_KEY_SESSION = 'bloop_demo_session_v2'
const STORAGE_KEY_SETTINGS_PREFIX = 'bloop_settings_'

interface StoredDemoUser {
  user: AuthUser
  passwordHash: string
}

interface NewIssueInput {
  title: string
  description: string
  category: IssueCategory
  building: string
  location: string
  priority: IssuePriority
  imageUrl?: string
  imageFile?: File | null
}

interface RegisterStudentInput {
  name: string
  email: string
  password: string
  department: string
  academicYear: string
  studentId?: string
}

interface AuthResult {
  ok: boolean
  error?: string
  user?: AuthUser
}

interface BloopContextValue {
  authMode: 'supabase' | 'local-demo'
  isAuthReady: boolean
  isLoadingIssues: boolean
  issuesError: string | null
  lastSyncedAt: string | null
  currentUser: AuthUser | null
  profile: AuthUser
  issues: CampusIssue[]
  toasts: ToastItem[]
  registerStudent: (input: RegisterStudentInput) => Promise<AuthResult>
  loginWithRole: (email: string, password: string, expectedRole: UserRole) => Promise<AuthResult>
  logout: () => Promise<void>
  refreshIssues: () => Promise<void>
  addIssue: (input: NewIssueInput) => Promise<CampusIssue | null>
  updateIssueStatus: (id: string, status: IssueStatus, note?: string) => Promise<void>
  updateIssueAdminNotes: (id: string, adminNotes: string) => Promise<void>
  updateIssueAssignee: (id: string, assignee: string) => Promise<void>
  deleteOwnPendingIssue: (id: string) => Promise<boolean>
  addIssueComment: (id: string, text: string) => Promise<void>
  toggleUpvote: (id: string) => void
  updateProfile: (
    patch: Partial<
      Pick<
        AuthUser,
        'name' | 'phone' | 'department' | 'academicYear' | 'hostelOrCommute' | 'bio' | 'avatarColor' | 'avatarEmoji' | 'customAvatarUrl'
      >
    >,
  ) => Promise<void>
  updateSettings: (patch: Partial<UserSettings>) => void
  resetDemoData: () => void
  pushToast: (toast: Omit<ToastItem, 'id'>) => void
  dismissToast: (id: string) => void
  counts: {
    total: number
    pending: number
    inProgress: number
    resolved: number
  }
}

const BloopContext = createContext<BloopContextValue | null>(null)

function safeLoad<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function loadUserSettings(userId: string): UserSettings {
  return safeLoad<UserSettings>(`${STORAGE_KEY_SETTINGS_PREFIX}${userId}`, {
    ...DEFAULT_USER_SETTINGS,
  })
}

function saveUserSettings(userId: string, settings: UserSettings) {
  try {
    localStorage.setItem(`${STORAGE_KEY_SETTINGS_PREFIX}${userId}`, JSON.stringify(settings))
  } catch {
    // ignore
  }
}

async function ensureSeededDemoUsers(): Promise<StoredDemoUser[]> {
  const existing = safeLoad<StoredDemoUser[] | null>(STORAGE_KEY_USERS, null)
  if (existing && Array.isArray(existing) && existing.length > 0) {
    return existing
  }
  const seeded: StoredDemoUser[] = await Promise.all(
    DEMO_SEED_USERS.map(async (entry) => ({
      user: entry.user,
      passwordHash: await hashDemoPassword(entry.demoPasswordPlain),
    })),
  )
  try {
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(seeded))
  } catch {
    // ignore
  }
  return seeded
}

interface SupabaseReportRow {
  id: string
  code: string
  student_id: string
  title: string
  description: string
  category: IssueCategory
  building: string
  location: string
  priority: IssuePriority
  image_url: string | null
  status: IssueStatus
  admin_notes: string | null
  assignee: string | null
  upvotes: number
  created_at: string
  updated_at: string
  users?: { name?: string; student_id?: string } | Array<{ name?: string; student_id?: string }> | null
  report_timeline?: Array<{
    id: string
    status: IssueStatus | 'Note'
    title: string
    description: string
    actor: string
    created_at: string
  }>
}

function mapSupabaseReport(row: SupabaseReportRow, viewerId: string): CampusIssue {
  const owner = Array.isArray(row.users) ? row.users[0] : row.users
  const timeline: TimelineEvent[] = (row.report_timeline ?? [])
    .slice()
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .map((evt) => ({
      id: evt.id,
      status: evt.status,
      title: evt.title,
      description: evt.description,
      actor: evt.actor,
      timestamp: evt.created_at,
    }))

  return {
    id: row.id,
    code: row.code,
    studentId: row.student_id,
    title: row.title,
    description: row.description,
    category: row.category,
    building: row.building,
    location: row.location,
    priority: row.priority,
    imageUrl: row.image_url || undefined,
    illustrationTheme: row.category,
    status: row.status,
    adminNotes: row.admin_notes || '',
    assignee: row.assignee || 'Unassigned',
    upvotes: row.upvotes ?? 1,
    submittedAt: row.created_at,
    updatedAt: row.updated_at,
    reportedBy: owner?.name || 'Student',
    reporterId: owner?.student_id || row.student_id.slice(0, 8),
    isMine: row.student_id === viewerId,
    timeline,
  }
}

export function BloopProvider({ children }: { children: ReactNode }) {
  const authMode: 'supabase' | 'local-demo' = isSupabaseConfigured ? 'supabase' : 'local-demo'

  const [isAuthReady, setIsAuthReady] = useState(false)
  const [isLoadingIssues, setIsLoadingIssues] = useState(false)
  const [issuesError, setIssuesError] = useState<string | null>(null)
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null)
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null)
  const [allIssues, setAllIssues] = useState<CampusIssue[]>(() =>
    authMode === 'local-demo'
      ? safeLoad<CampusIssue[]>(STORAGE_KEY_ISSUES, INITIAL_ISSUES)
      : [],
  )
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const verifyingRoleLoginRef = useRef(false)

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const pushToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id))
    }, 4000)
  }, [])

  // Persist local demo reports when in local-demo mode
  useEffect(() => {
    if (authMode !== 'local-demo') return
    try {
      localStorage.setItem(STORAGE_KEY_ISSUES, JSON.stringify(allIssues))
    } catch {
      // ignore storage quota errors
    }
  }, [allIssues, authMode])

  // Apply reduce-motion preference
  useEffect(() => {
    const reduced = currentUser?.settings.reduceMotion ?? false
    document.documentElement.classList.toggle('reduce-motion', reduced)
  }, [currentUser?.settings.reduceMotion])

  const loadSupabaseProfile = useCallback(async (userId: string): Promise<AuthUser | null> => {
    if (!supabase) return null
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single()

    if (error || !data) return null
    return {
      id: data.id,
      name: data.name,
      email: data.email,
      role: data.role === 'admin' ? 'admin' : 'student',
      department: data.department || 'General',
      academicYear: data.academic_year || '1st Year (Freshman)',
      studentId: data.student_id || '',
      phone: data.phone || '',
      hostelOrCommute: data.residence || '',
      bio: data.bio || '',
      avatarColor: data.avatar_color || '#7558F5',
      avatarEmoji: data.avatar_emoji || '🚀',
      createdAt: data.created_at,
      settings: loadUserSettings(data.id),
    }
  }, [])

  const refreshIssues = useCallback(async () => {
    if (authMode === 'local-demo') {
      setIssuesError(null)
      setAllIssues(safeLoad<CampusIssue[]>(STORAGE_KEY_ISSUES, INITIAL_ISSUES))
      setLastSyncedAt(new Date().toISOString())
      return
    }
    if (!supabase || !currentUser) {
      setAllIssues([])
      setIssuesError(null)
      return
    }
    setIsLoadingIssues(true)
    setIssuesError(null)
    const { data, error } = await supabase
      .from('reports')
      .select(
        '*, users:student_id(name, student_id), report_timeline(id, status, title, description, actor, created_at)',
      )
      .order('created_at', { ascending: false })

    if (error) {
      setAllIssues([])
      setIssuesError(error.message || 'Unable to load reports right now.')
      pushToast({
        title: 'Could not load reports',
        message: error.message,
        variant: 'error',
      })
    } else if (data) {
      setAllIssues((data as SupabaseReportRow[]).map((row) => mapSupabaseReport(row, currentUser.id)))
      setLastSyncedAt(new Date().toISOString())
    }
    setIsLoadingIssues(false)
  }, [authMode, currentUser, pushToast])

  // Bootstrap session on mount
  useEffect(() => {
    let active = true

    if (authMode === 'local-demo') {
      void (async () => {
        const users = await ensureSeededDemoUsers()
        const sessionUserId = localStorage.getItem(STORAGE_KEY_SESSION)
        if (!active) return
        if (sessionUserId) {
          const found = users.find((u) => u.user.id === sessionUserId)
          if (found) {
            setCurrentUser({
              ...found.user,
              settings: loadUserSettings(found.user.id),
            })
          } else {
            localStorage.removeItem(STORAGE_KEY_SESSION)
          }
        }
        setIsAuthReady(true)
      })()
      return () => {
        active = false
      }
    }

    if (!supabase) {
      setIsAuthReady(true)
      return
    }

    void (async () => {
      const { data } = await supabase.auth.getSession()
      if (!active) return
      if (data.session?.user) {
        const loaded = await loadSupabaseProfile(data.session.user.id)
        if (active) setCurrentUser(loaded)
      }
      if (active) setIsAuthReady(true)
    })()

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      // Let loginWithRole verify the authoritative role before exposing currentUser
      if (verifyingRoleLoginRef.current) return
      if (!session?.user) {
        setCurrentUser(null)
        setAllIssues([])
        return
      }
      void loadSupabaseProfile(session.user.id).then((loaded) => {
        if (active && !verifyingRoleLoginRef.current) setCurrentUser(loaded)
      })
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [authMode, loadSupabaseProfile])

  // Load reports & subscribe to live updates whenever the authenticated user ID changes
  const currentUserId = currentUser?.id
  useEffect(() => {
    if (authMode !== 'supabase' || !currentUserId || !supabase) return
    void refreshIssues()

    const channel = supabase
      .channel(`bloop-live-reports-${currentUserId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reports' },
        () => {
          void refreshIssues()
        },
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'report_timeline' },
        () => {
          void refreshIssues()
        },
      )
      .subscribe()

    return () => {
      void supabase?.removeChannel(channel)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authMode, currentUserId])

  // Scoped reports honoring RBAC strictly
  const visibleIssues = useMemo(() => {
    if (!currentUser) return []
    if (currentUser.role === 'admin') {
      return allIssues.map((issue) => ({
        ...issue,
        isMine: issue.studentId === currentUser.id,
      }))
    }
    // Students can ONLY see their own reports
    return allIssues
      .filter((issue) => issue.studentId === currentUser.id)
      .map((issue) => ({ ...issue, isMine: true }))
  }, [allIssues, currentUser])

  const counts = useMemo(() => {
    return visibleIssues.reduce(
      (acc, issue) => {
        if (issue.status === 'Pending') {
          acc.pending += 1
          acc.total += 1
        } else if (issue.status === 'In Progress') {
          acc.inProgress += 1
          acc.total += 1
        } else if (issue.status === 'Resolved') {
          acc.resolved += 1
          acc.total += 1
        }
        return acc
      },
      { total: 0, pending: 0, inProgress: 0, resolved: 0 },
    )
  }, [visibleIssues])

  // Public registration: STRICTLY creates a STUDENT account only.
  const registerStudent = useCallback(
    async (input: RegisterStudentInput): Promise<AuthResult> => {
      const name = input.name.trim()
      const email = input.email.trim().toLowerCase()
      const password = input.password

      if (name.length < 2) return { ok: false, error: 'Please enter your full name.' }
      if (!email.includes('@')) return { ok: false, error: 'Please enter a valid email address.' }
      if (password.length < 8) {
        return { ok: false, error: 'Password must be at least 8 characters long.' }
      }

      if (authMode === 'supabase' && supabase) {
        // Notice: NO role field is sent. Backend trigger ALWAYS assigns 'student'.
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name,
              department: input.department,
              academic_year: input.academicYear,
              student_id: input.studentId?.trim() || '',
            },
          },
        })
        if (error) return { ok: false, error: error.message }
        if (!data.session) {
          pushToast({
            title: 'Account created',
            message: 'Please check your email to confirm your student account, then sign in.',
            variant: 'info',
          })
          return { ok: true }
        }
        const loaded = await loadSupabaseProfile(data.session.user.id)
        if (loaded) setCurrentUser(loaded)
        pushToast({
          title: `Welcome, ${name.split(' ')[0]}!`,
          message: 'Your student account is ready.',
          variant: 'success',
        })
        return { ok: true, user: loaded ?? undefined }
      }

      // Local demo fallback
      const users = await ensureSeededDemoUsers()
      if (users.some((u) => u.user.email.toLowerCase() === email)) {
        return { ok: false, error: 'An account with this email already exists.' }
      }
      const newUser: AuthUser = {
        id: `demo-student-${Date.now()}`,
        name,
        email,
        role: 'student', // Hardcoded: public registration can NEVER create admin accounts
        department: input.department,
        academicYear: input.academicYear,
        studentId: input.studentId?.trim() || `STU-${Math.floor(1000 + Math.random() * 9000)}`,
        phone: '',
        hostelOrCommute: '',
        bio: 'BLOOP student reporter keeping campus running smoothly.',
        avatarColor: '#7558F5',
        avatarEmoji: '✨',
        createdAt: new Date().toISOString(),
        settings: { ...DEFAULT_USER_SETTINGS },
      }
      const passwordHash = await hashDemoPassword(password)
      const updated = [...users, { user: newUser, passwordHash }]
      localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(updated))
      localStorage.setItem(STORAGE_KEY_SESSION, newUser.id)
      setCurrentUser(newUser)
      pushToast({
        title: `Welcome to BLOOP, ${name.split(' ')[0]}!`,
        message: 'Student demo account created & signed in locally.',
        variant: 'success',
      })
      return { ok: true, user: newUser }
    },
    [authMode, loadSupabaseProfile, pushToast],
  )

  const loginWithRole = useCallback(
    async (emailRaw: string, password: string, expectedRole: UserRole): Promise<AuthResult> => {
      const email = emailRaw.trim().toLowerCase()
      if (!email || !password) {
        return { ok: false, error: 'Enter both your email and password.' }
      }

      if (authMode === 'supabase' && supabase) {
        verifyingRoleLoginRef.current = true
        try {
          const { data, error } = await supabase.auth.signInWithPassword({ email, password })
          if (error || !data.user) {
            return { ok: false, error: error?.message || 'Invalid email or password.' }
          }
          const loaded = await loadSupabaseProfile(data.user.id)
          if (!loaded) {
            await supabase.auth.signOut()
            return { ok: false, error: 'Profile record not found. Contact campus IT.' }
          }
          if (loaded.role !== expectedRole) {
            await supabase.auth.signOut()
            return {
              ok: false,
              error:
                expectedRole === 'admin'
                  ? 'Access denied. This portal is for authorized administrators only.'
                  : 'This account is an administrator account. Please sign in at /admin/login.',
            }
          }
          setCurrentUser(loaded)
          pushToast({
            title:
              expectedRole === 'admin'
                ? 'Admin session started'
                : `Welcome back, ${loaded.name.split(' ')[0]}!`,
            message:
              expectedRole === 'admin'
                ? 'Welcome to the Campus Operations Console.'
                : 'Ready to report and track campus issues.',
            variant: 'success',
          })
          return { ok: true, user: loaded }
        } finally {
          verifyingRoleLoginRef.current = false
        }
      }

      // Local demo mode
      const users = await ensureSeededDemoUsers()
      const found = users.find((u) => u.user.email.toLowerCase() === email)
      if (!found) {
        return { ok: false, error: 'No account found for that email address.' }
      }
      const attemptHash = await hashDemoPassword(password)
      if (attemptHash !== found.passwordHash) {
        return { ok: false, error: 'Incorrect password. Please try again.' }
      }
      if (found.user.role !== expectedRole) {
        return {
          ok: false,
          error:
            expectedRole === 'admin'
              ? 'Access denied. Student accounts cannot sign in through the Admin Login.'
              : 'This is an administrator account. Please use /admin/login instead.',
        }
      }

      const loadedUser: AuthUser = {
        ...found.user,
        settings: loadUserSettings(found.user.id),
      }
      localStorage.setItem(STORAGE_KEY_SESSION, loadedUser.id)
      setCurrentUser(loadedUser)
      pushToast({
        title: expectedRole === 'admin' ? 'Admin Console unlocked (Demo)' : `Welcome back, ${loadedUser.name.split(' ')[0]}!`,
        message:
          expectedRole === 'admin'
            ? 'Welcome to the Campus Operations Console.'
            : 'Ready to report and track campus issues.',
        variant: 'success',
      })
      return { ok: true, user: loadedUser }
    },
    [authMode, loadSupabaseProfile, pushToast],
  )

  const logout = useCallback(async () => {
    if (authMode === 'supabase' && supabase) {
      await supabase.auth.signOut()
    } else {
      localStorage.removeItem(STORAGE_KEY_SESSION)
    }
    setCurrentUser(null)
    pushToast({
      title: 'Signed out',
      message: 'Your session has been cleared.',
      variant: 'info',
    })
  }, [authMode, pushToast])

  const addIssue = useCallback(
    async (input: NewIssueInput): Promise<CampusIssue | null> => {
      if (!currentUser || currentUser.role !== 'student') {
        pushToast({
          title: 'Sign in required',
          message: 'Only authenticated students can submit new reports.',
          variant: 'error',
        })
        return null
      }

      const now = new Date().toISOString()
      const code = generateIssueCode(allIssues.length + 12)

      if (authMode === 'supabase' && supabase) {
        let uploadedUrl: string | null = null
        if (input.imageFile) {
          const rawExt = input.imageFile.name.split('.').pop() || 'jpg'
          const ext = rawExt.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg'
          const filePath = `${currentUser.id}/${Date.now()}.${ext}`
          const { error: uploadError } = await supabase.storage
            .from('report-images')
            .upload(filePath, input.imageFile, {
              upsert: false,
              contentType: input.imageFile.type || 'image/jpeg',
            })
          if (!uploadError) {
            const { data: pub } = supabase.storage.from('report-images').getPublicUrl(filePath)
            uploadedUrl = pub.publicUrl
          } else {
            pushToast({
              title: 'Image upload skipped',
              message: uploadError.message,
              variant: 'warning',
            })
          }
        }

        const { data: inserted, error } = await supabase
          .from('reports')
          .insert({
            code,
            student_id: currentUser.id,
            title: input.title.trim(),
            description: input.description.trim(),
            category: input.category,
            building: input.building,
            location: input.location.trim(),
            priority: input.priority,
            image_url: uploadedUrl,
            status: 'Pending',
            admin_notes: '',
            assignee: 'Unassigned',
            upvotes: 1,
          })
          .select('*, users:student_id(name, student_id)')
          .single()

        if (error || !inserted) {
          pushToast({
            title: 'Could not submit report',
            message: error?.message || 'Something went wrong. Please try again.',
            variant: 'error',
          })
          return null
        }

        // Initial 'Pending' timeline entry is created automatically by the
        // database trigger `log_initial_report_timeline()` on public.reports.
        const { data: timelineRows } = await supabase
          .from('report_timeline')
          .select('id, status, title, description, actor, created_at')
          .eq('report_id', inserted.id)
          .order('created_at', { ascending: true })

        const mapped = mapSupabaseReport(
          {
            ...(inserted as SupabaseReportRow),
            report_timeline: timelineRows ?? [],
          },
          currentUser.id,
        )
        if (mapped.timeline.length === 0) {
          mapped.timeline = [
            {
              id: `t-${Date.now()}`,
              status: 'Pending',
              title: 'Report submitted',
              description: `Logged in ${input.building} (${input.location.trim()}).`,
              actor: currentUser.name,
              timestamp: mapped.submittedAt || now,
            },
          ]
        }
        setAllIssues((prev) => [mapped, ...prev])
        pushToast({
          title: `Report ${mapped.code} submitted!`,
          message: 'Follow its progress anytime in My Reports.',
          variant: 'success',
        })
        return mapped
      }

      const newIssue: CampusIssue = {
        id: `iss-${Date.now()}`,
        code,
        studentId: currentUser.id,
        title: input.title.trim(),
        description: input.description.trim(),
        category: input.category,
        building: input.building,
        location: input.location.trim(),
        status: 'Pending',
        priority: input.priority,
        adminNotes: '',
        submittedAt: now,
        updatedAt: now,
        reportedBy: currentUser.name,
        reporterId: currentUser.studentId,
        assignee: 'Unassigned',
        upvotes: 1,
        upvotedByMe: true,
        imageUrl: input.imageUrl,
        illustrationTheme: input.category,
        isMine: true,
        timeline: [
          {
            id: `t-${Date.now()}`,
            status: 'Pending',
            title: 'Report submitted',
            description: `Logged in ${input.building} (${input.location.trim()}).`,
            actor: currentUser.name,
            timestamp: now,
          },
        ],
      }
      setAllIssues((prev) => [newIssue, ...prev])
      pushToast({
        title: `Report ${newIssue.code} submitted!`,
        message: 'Follow its progress anytime in My Reports.',
        variant: 'success',
      })
      return newIssue
    },
    [allIssues.length, authMode, currentUser, pushToast],
  )

  const updateIssueStatus = useCallback(
    async (id: string, status: IssueStatus, note?: string) => {
      if (!currentUser || currentUser.role !== 'admin') {
        pushToast({
          title: 'Permission denied',
          message: 'Only authorized administrators can change complaint status.',
          variant: 'error',
        })
        return
      }
      const now = new Date().toISOString()
      const cleanNote = note?.trim()
      const defaultDesc =
        status === 'Resolved'
          ? 'Issue marked resolved and closed.'
          : status === 'In Progress'
            ? 'Maintenance team actively working on this report.'
            : 'Returned to pending queue for review.'

      if (authMode === 'supabase' && supabase) {
        const updatePayload: Record<string, string> = { status }
        if (cleanNote) updatePayload.admin_notes = cleanNote
        const { error } = await supabase.from('reports').update(updatePayload).eq('id', id)
        if (error) {
          pushToast({ title: 'Update failed', message: error.message, variant: 'error' })
          return
        }
        const { error: timelineError } = await supabase.from('report_timeline').insert({
          report_id: id,
          status,
          title: `Status updated to ${status}`,
          description: cleanNote || defaultDesc,
          actor: currentUser.name,
        })
        if (timelineError) {
          pushToast({
            title: 'Status saved, timeline warning',
            message: timelineError.message,
            variant: 'warning',
          })
        }
      }

      setAllIssues((prev) =>
        prev.map((issue) => {
          if (issue.id !== id) return issue
          return {
            ...issue,
            status,
            adminNotes: cleanNote !== undefined && cleanNote !== '' ? cleanNote : issue.adminNotes,
            updatedAt: now,
            timeline: [
              ...issue.timeline,
              {
                id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                status,
                title: `Status updated to ${status}`,
                description: cleanNote || defaultDesc,
                actor: currentUser.name,
                timestamp: now,
              },
            ],
          }
        }),
      )
      pushToast({
        title: `Status changed to ${status}`,
        message: cleanNote || 'Synced to the student dashboard immediately.',
        variant: status === 'Resolved' ? 'success' : 'info',
      })
    },
    [authMode, currentUser, pushToast],
  )

  const updateIssueAdminNotes = useCallback(
    async (id: string, adminNotes: string) => {
      if (!currentUser || currentUser.role !== 'admin') {
        pushToast({
          title: 'Permission denied',
          message: 'Only administrators can edit resolution notes.',
          variant: 'error',
        })
        return
      }
      const trimmed = adminNotes.trim()
      const now = new Date().toISOString()

      if (authMode === 'supabase' && supabase) {
        const { error } = await supabase
          .from('reports')
          .update({ admin_notes: trimmed })
          .eq('id', id)
        if (error) {
          pushToast({ title: 'Could not save notes', message: error.message, variant: 'error' })
          return
        }
        if (trimmed) {
          const { error: timelineError } = await supabase.from('report_timeline').insert({
            report_id: id,
            status: 'Note',
            title: 'Resolution note updated',
            description: trimmed,
            actor: currentUser.name,
          })
          if (timelineError) {
            pushToast({
              title: 'Notes saved, timeline warning',
              message: timelineError.message,
              variant: 'warning',
            })
          }
        }
      }

      setAllIssues((prev) =>
        prev.map((issue) =>
          issue.id === id
            ? {
                ...issue,
                adminNotes: trimmed,
                updatedAt: now,
                timeline: trimmed
                  ? [
                      ...issue.timeline,
                      {
                        id: `t-${Date.now()}`,
                        status: 'Note',
                        title: 'Resolution note updated',
                        description: trimmed,
                        actor: currentUser.name,
                        timestamp: now,
                      },
                    ]
                  : issue.timeline,
              }
            : issue,
        ),
      )
      pushToast({
        title: 'Resolution notes saved',
        message: 'Visible to the reporting student in their tracker.',
        variant: 'success',
      })
    },
    [authMode, currentUser, pushToast],
  )

  const updateIssueAssignee = useCallback(
    async (id: string, assignee: string) => {
      if (!currentUser || currentUser.role !== 'admin') {
        pushToast({
          title: 'Permission denied',
          message: 'Only administrators can assign reports.',
          variant: 'error',
        })
        return
      }
      const now = new Date().toISOString()
      if (authMode === 'supabase' && supabase) {
        const { error } = await supabase.from('reports').update({ assignee }).eq('id', id)
        if (error) {
          pushToast({ title: 'Assignment failed', message: error.message, variant: 'error' })
          return
        }
        const { error: timelineError } = await supabase.from('report_timeline').insert({
          report_id: id,
          status: 'Note',
          title: assignee === 'Unassigned' ? 'Assignee cleared' : `Assigned to ${assignee}`,
          description: 'Ownership updated from the Admin Console.',
          actor: currentUser.name,
        })
        if (timelineError) {
          pushToast({
            title: 'Assignee saved, timeline warning',
            message: timelineError.message,
            variant: 'warning',
          })
        }
      }

      setAllIssues((prev) =>
        prev.map((issue) =>
          issue.id === id
            ? {
                ...issue,
                assignee,
                updatedAt: now,
                timeline: [
                  ...issue.timeline,
                  {
                    id: `t-${Date.now()}`,
                    status: 'Note',
                    title: assignee === 'Unassigned' ? 'Assignee cleared' : `Assigned to ${assignee}`,
                    description: 'Ownership updated from the Admin Console.',
                    actor: currentUser.name,
                    timestamp: now,
                  },
                ],
              }
            : issue,
        ),
      )
      pushToast({
        title: 'Assignee updated',
        message: assignee === 'Unassigned' ? 'Returned to unassigned queue.' : `Now assigned to ${assignee}.`,
        variant: 'info',
      })
    },
    [authMode, currentUser, pushToast],
  )

  const deleteOwnPendingIssue = useCallback(
    async (id: string): Promise<boolean> => {
      if (!currentUser) return false
      const target = allIssues.find((i) => i.id === id)
      if (!target) return false
      if (target.studentId !== currentUser.id || target.status !== 'Pending') {
        pushToast({
          title: 'Cannot delete report',
          message: 'Students can only delete their own Pending reports.',
          variant: 'error',
        })
        return false
      }
      if (authMode === 'supabase' && supabase) {
        const { error } = await supabase.from('reports').delete().eq('id', id)
        if (error) {
          pushToast({ title: 'Delete failed', message: error.message, variant: 'error' })
          return false
        }
      }
      setAllIssues((prev) => prev.filter((i) => i.id !== id))
      pushToast({
        title: 'Report deleted',
        message: `${target.code} has been removed.`,
        variant: 'info',
      })
      return true
    },
    [allIssues, authMode, currentUser, pushToast],
  )

  const addIssueComment = useCallback(
    async (id: string, text: string) => {
      if (!currentUser) return
      const trimmed = text.trim()
      if (!trimmed) return
      const target = allIssues.find((i) => i.id === id)
      if (!target) return
      if (currentUser.role !== 'admin') {
        pushToast({
          title: 'Timeline updates are admin-only',
          message: 'Only authorized administrators can add entries to the official report timeline.',
          variant: 'warning',
        })
        return
      }
      const now = new Date().toISOString()
      const title = 'Admin update'

      if (authMode === 'supabase' && supabase) {
        const { error } = await supabase.from('report_timeline').insert({
          report_id: id,
          status: 'Note',
          title,
          description: trimmed,
          actor: currentUser.name,
        })
        if (error) {
          pushToast({ title: 'Could not post note', message: error.message, variant: 'error' })
          return
        }
      }

      setAllIssues((prev) =>
        prev.map((issue) =>
          issue.id === id
            ? {
                ...issue,
                updatedAt: now,
                timeline: [
                  ...issue.timeline,
                  {
                    id: `t-${Date.now()}`,
                    status: 'Note',
                    title,
                    description: trimmed,
                    actor: currentUser.name,
                    timestamp: now,
                  },
                ],
              }
            : issue,
        ),
      )
      pushToast({
        title: 'Note posted',
        message: 'Added to the complaint timeline.',
        variant: 'success',
      })
    },
    [allIssues, authMode, currentUser, pushToast],
  )

  const toggleUpvote = useCallback((id: string) => {
    setAllIssues((prev) =>
      prev.map((issue) => {
        if (issue.id !== id) return issue
        const nextUpvoted = !issue.upvotedByMe
        return {
          ...issue,
          upvotedByMe: nextUpvoted,
          upvotes: Math.max(0, issue.upvotes + (nextUpvoted ? 1 : -1)),
        }
      }),
    )
  }, [])

  // Explicitly excludes `role`, `id`, `email`, and `createdAt` so users can never escalate privileges.
  const updateProfile = useCallback(
    async (
      patch: Partial<
        Pick<
          AuthUser,
          'name' | 'phone' | 'department' | 'academicYear' | 'hostelOrCommute' | 'bio' | 'avatarColor' | 'avatarEmoji' | 'customAvatarUrl'
        >
      >,
    ) => {
      if (!currentUser) return

      if (authMode === 'supabase' && supabase) {
        const { error } = await supabase
          .from('users')
          .update({
            name: patch.name ?? currentUser.name,
            phone: patch.phone ?? currentUser.phone,
            department: patch.department ?? currentUser.department,
            academic_year: patch.academicYear ?? currentUser.academicYear,
            residence: patch.hostelOrCommute ?? currentUser.hostelOrCommute,
            bio: patch.bio ?? currentUser.bio,
            avatar_color: patch.avatarColor ?? currentUser.avatarColor,
            avatar_emoji: patch.avatarEmoji ?? currentUser.avatarEmoji,
          })
          .eq('id', currentUser.id)
        if (error) {
          pushToast({ title: 'Could not save profile', message: error.message, variant: 'error' })
          return
        }
      } else {
        const users = await ensureSeededDemoUsers()
        const updatedUsers = users.map((entry) => {
          if (entry.user.id !== currentUser.id) return entry
          return {
            ...entry,
            user: {
              ...entry.user,
              ...patch,
              role: entry.user.role, // Lock role immutably
              id: entry.user.id,
              email: entry.user.email,
            },
          }
        })
        localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(updatedUsers))
      }

      setCurrentUser((prev) =>
        prev
          ? {
              ...prev,
              ...patch,
              role: prev.role,
              id: prev.id,
              email: prev.email,
            }
          : null,
      )
      pushToast({
        title: 'Profile saved',
        message: 'Changes persisted successfully.',
        variant: 'success',
      })
    },
    [authMode, currentUser, pushToast],
  )

  const updateSettings = useCallback(
    (patch: Partial<UserSettings>) => {
      setCurrentUser((prev) => {
        if (!prev) return null
        const nextSettings = { ...prev.settings, ...patch }
        saveUserSettings(prev.id, nextSettings)
        return { ...prev, settings: nextSettings }
      })
    },
    [],
  )

  const resetDemoData = useCallback(() => {
    if (authMode === 'supabase') {
      pushToast({
        title: 'Action unavailable',
        message: 'Sample reset is only used for offline preview sessions.',
        variant: 'info',
      })
      return
    }
    setAllIssues(INITIAL_ISSUES)
    try {
      localStorage.setItem(STORAGE_KEY_ISSUES, JSON.stringify(INITIAL_ISSUES))
    } catch {
      // ignore
    }
    pushToast({
      title: 'Demo reports restored',
      message: 'Sample complaints reset. User accounts remain intact.',
      variant: 'info',
    })
  }, [authMode, pushToast])

  const value = useMemo<BloopContextValue>(
    () => ({
      authMode,
      isAuthReady,
      isLoadingIssues,
      issuesError,
      lastSyncedAt,
      currentUser,
      profile: currentUser ?? INITIAL_PROFILE,
      issues: visibleIssues,
      toasts,
      registerStudent,
      loginWithRole,
      logout,
      refreshIssues,
      addIssue,
      updateIssueStatus,
      updateIssueAdminNotes,
      updateIssueAssignee,
      deleteOwnPendingIssue,
      addIssueComment,
      toggleUpvote,
      updateProfile,
      updateSettings,
      resetDemoData,
      pushToast,
      dismissToast,
      counts,
    }),
    [
      authMode,
      isAuthReady,
      isLoadingIssues,
      issuesError,
      lastSyncedAt,
      currentUser,
      visibleIssues,
      toasts,
      registerStudent,
      loginWithRole,
      logout,
      refreshIssues,
      addIssue,
      updateIssueStatus,
      updateIssueAdminNotes,
      updateIssueAssignee,
      deleteOwnPendingIssue,
      addIssueComment,
      toggleUpvote,
      updateProfile,
      updateSettings,
      resetDemoData,
      pushToast,
      dismissToast,
      counts,
    ],
  )

  return <BloopContext.Provider value={value}>{children}</BloopContext.Provider>
}

export function useBloop() {
  const ctx = useContext(BloopContext)
  if (!ctx) {
    throw new Error('useBloop must be used within a BloopProvider')
  }
  return ctx
}
