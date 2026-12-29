import { useMemo, useRef, useState, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Bell,
  Camera,
  Check,
  Edit3,
  GraduationCap,
  Home,
  Mail,
  Phone,
  RotateCcw,
  ShieldCheck,
  Sliders,
  UserCheck,
  X,
} from 'lucide-react'
import { BloopMascot } from '../components/BloopMascot'
import { IssueDetailModal } from '../components/IssueDetailModal'
import { CategoryBadge, StatusBadge } from '../components/StatusBadge'
import { useBloop } from '../hooks/useBloopStore'
import { AppLayout } from '../layouts/AppLayout'
import { ACADEMIC_YEARS, AVATAR_PALETTES, DEPARTMENTS } from '../utils/constants'
import { cn, formatShortDate, getInitials } from '../utils/formatters'

export function ProfilePage() {
  const { authMode, issues, profile, logout, updateProfile, updateSettings, resetDemoData, pushToast } = useBloop()
  const fileRef = useRef<HTMLInputElement | null>(null)

  const [editing, setEditing] = useState(false)
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null)
  const [draft, setDraft] = useState({
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    department: profile.department,
    academicYear: profile.academicYear,
    hostelOrCommute: profile.hostelOrCommute,
    bio: profile.bio,
  })

  const myReports = useMemo(() => {
    return issues
      .filter((i) => i.isMine)
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
  }, [issues])

  const myResolved = myReports.filter((i) => i.status === 'Resolved').length
  const totalUpvotesGiven = issues.filter((i) => i.upvotedByMe).length

  const startEdit = () => {
    setDraft({
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
      department: profile.department,
      academicYear: profile.academicYear,
      hostelOrCommute: profile.hostelOrCommute,
      bio: profile.bio,
    })
    setEditing(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!draft.name.trim()) {
      pushToast({
        title: 'Name required',
        message: 'Please enter a display name before saving.',
        variant: 'warning',
      })
      return
    }
    await updateProfile(draft)
    setEditing(false)
  }

  const handleAvatarUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateProfile({ customAvatarUrl: reader.result })
      }
    }
    reader.readAsDataURL(file)
  }

  return (
    <AppLayout mode="student">
      <div className="space-y-6 animate-slide-up">
        {/* Header Card */}
        <section className="relative overflow-hidden rounded-[30px] bg-white border border-[#ECE9F6] shadow-[var(--shadow-soft)]">
          {/* Playful Banner */}
          <div className="h-28 sm:h-32 bg-gradient-to-r from-[#7558F5] via-[#6B8BFF] to-[#FF8AB8] relative overflow-hidden">
            <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-white/15" />
            <div className="absolute left-12 -bottom-10 w-32 h-32 rounded-full bg-[#FFD166]/35" />
          </div>

          <div className="px-5 sm:px-8 pb-6 sm:pb-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-14 mb-5">
              <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                <div className="relative self-start">
                  {profile.customAvatarUrl ? (
                    <img
                      src={profile.customAvatarUrl}
                      alt={profile.name}
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-[28px] object-cover border-4 border-white shadow-lg"
                    />
                  ) : (
                    <div
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-[28px] border-4 border-white shadow-lg flex flex-col items-center justify-center text-white select-none"
                      style={{ backgroundColor: profile.avatarColor }}
                    >
                      <span className="text-3xl leading-none">{profile.avatarEmoji}</span>
                      <span className="font-display font-extrabold text-xs tracking-wider mt-1 opacity-90">
                        {getInitials(profile.name)}
                      </span>
                    </div>
                  )}
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarUpload}
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="absolute -bottom-1 -right-1 w-9 h-9 rounded-xl bg-[#7558F5] text-white border-2 border-white flex items-center justify-center hover:bg-[#5C3EE0] transition-colors shadow-sm cursor-pointer"
                    aria-label="Upload profile photo"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                </div>

                <div className="pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#242238]">
                      {profile.name}
                    </h1>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EFEAFF] text-[#5234D6] text-[11px] font-bold">
                      <UserCheck className="w-3 h-3" />
                      {profile.studentId}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-[#65627C] mt-1">
                    {profile.department} · {profile.academicYear}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 self-start sm:self-end">
                {!editing ? (
                  <button
                    type="button"
                    onClick={startEdit}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#EFEAFF] hover:bg-[#7558F5] text-[#5234D6] hover:text-white font-display font-bold text-xs sm:text-sm transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                    Edit profile
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#F4F2FA] text-[#65627C] font-display font-bold text-xs sm:text-sm cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                )}
              </div>
            </div>

            {/* Avatar palette picker */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#F0EDF8]">
              <span className="text-[11px] font-bold text-[#8C88A4] mr-1">Avatar style:</span>
              {AVATAR_PALETTES.map((pal) => {
                const active = !profile.customAvatarUrl && profile.avatarColor === pal.color
                return (
                  <button
                    key={pal.label}
                    type="button"
                    onClick={() =>
                      updateProfile({
                        avatarColor: pal.color,
                        avatarEmoji: pal.emoji,
                        customAvatarUrl: undefined,
                      })
                    }
                    className={cn(
                      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer',
                      active
                        ? 'border-[#7558F5] bg-[#EFEAFF] text-[#5234D6]'
                        : 'border-[#ECE9F6] bg-[#FAF9FD] text-[#54506D] hover:bg-white',
                    )}
                  >
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: pal.color }}
                    />
                    {pal.label}
                  </button>
                )
              })}
            </div>

            {/* Mini profile stats */}
            <div className="grid grid-cols-3 gap-3 mt-5">
              <div className="rounded-2xl bg-[#FAF9FD] border border-[#ECE9F6] p-3.5 text-center sm:text-left">
                <div className="font-display font-extrabold text-xl sm:text-2xl text-[#242238]">
                  {myReports.length}
                </div>
                <div className="text-[11px] font-semibold text-[#65627C]">Reports filed</div>
              </div>
              <div className="rounded-2xl bg-[#E9FAF2]/70 border border-[#BDEFD7] p-3.5 text-center sm:text-left">
                <div className="font-display font-extrabold text-xl sm:text-2xl text-[#1B7B50]">
                  {myResolved}
                </div>
                <div className="text-[11px] font-semibold text-[#3C7358]">Resolved</div>
              </div>
              <div className="rounded-2xl bg-[#EFEAFF]/70 border border-[#D7CCFF] p-3.5 text-center sm:text-left">
                <div className="font-display font-extrabold text-xl sm:text-2xl text-[#5234D6]">
                  {totalUpvotesGiven}
                </div>
                <div className="text-[11px] font-semibold text-[#5E5291]">Upvotes given</div>
              </div>
            </div>
          </div>
        </section>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left 7 cols: Personal Info + Report History */}
          <div className="lg:col-span-7 space-y-6 min-w-0">
            {/* Personal Information */}
            <section className="bg-white rounded-[26px] border border-[#ECE9F6] shadow-[var(--shadow-soft)] p-5 sm:p-6">
              <h2 className="font-display font-extrabold text-lg text-[#242238] mb-4">
                Personal information
              </h2>

              {editing ? (
                <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-[#54506D] mb-1">Full name</label>
                      <input
                        type="text"
                        value={draft.name}
                        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                        className="w-full rounded-xl border border-[#E5E1F3] bg-[#FAF9FD] px-3.5 py-2.5 text-sm outline-none focus:border-[#7558F5]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#54506D] mb-1">Email</label>
                      <input
                        type="email"
                        value={draft.email}
                        onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                        className="w-full rounded-xl border border-[#E5E1F3] bg-[#FAF9FD] px-3.5 py-2.5 text-sm outline-none focus:border-[#7558F5]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#54506D] mb-1">Phone</label>
                      <input
                        type="text"
                        value={draft.phone}
                        onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                        className="w-full rounded-xl border border-[#E5E1F3] bg-[#FAF9FD] px-3.5 py-2.5 text-sm outline-none focus:border-[#7558F5]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#54506D] mb-1">
                        Residence / Block
                      </label>
                      <input
                        type="text"
                        value={draft.hostelOrCommute}
                        onChange={(e) => setDraft({ ...draft, hostelOrCommute: e.target.value })}
                        className="w-full rounded-xl border border-[#E5E1F3] bg-[#FAF9FD] px-3.5 py-2.5 text-sm outline-none focus:border-[#7558F5]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#54506D] mb-1">
                        Department
                      </label>
                      <select
                        value={draft.department}
                        onChange={(e) => setDraft({ ...draft, department: e.target.value })}
                        className="w-full rounded-xl border border-[#E5E1F3] bg-[#FAF9FD] px-3.5 py-2.5 text-sm outline-none focus:border-[#7558F5]"
                      >
                        {DEPARTMENTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#54506D] mb-1">
                        Academic year
                      </label>
                      <select
                        value={draft.academicYear}
                        onChange={(e) => setDraft({ ...draft, academicYear: e.target.value })}
                        className="w-full rounded-xl border border-[#E5E1F3] bg-[#FAF9FD] px-3.5 py-2.5 text-sm outline-none focus:border-[#7558F5]"
                      >
                        {ACADEMIC_YEARS.map((y) => (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#54506D] mb-1">Short bio</label>
                    <textarea
                      rows={3}
                      value={draft.bio}
                      onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                      className="w-full rounded-xl border border-[#E5E1F3] bg-[#FAF9FD] px-3.5 py-2.5 text-sm outline-none focus:border-[#7558F5] resize-none"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="px-4 py-2.5 rounded-xl text-xs font-bold text-[#65627C] hover:bg-[#F4F2FA] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#7558F5] hover:bg-[#5C3EE0] text-white text-xs font-bold shadow-sm cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      Save changes
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-[#54506D] leading-relaxed bg-[#FAF9FD] border border-[#F0EDF8] rounded-2xl p-4">
                    {profile.bio}
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <InfoTile icon={Mail} label="Campus Email" value={profile.email} color="#7558F5" bg="#EFEAFF" />
                    <InfoTile icon={Phone} label="Phone Number" value={profile.phone} color="#4C8DFF" bg="#EBF2FF" />
                    <InfoTile icon={GraduationCap} label="Academic Year" value={profile.academicYear} color="#2AA871" bg="#E9FAF2" />
                    <InfoTile icon={Home} label="Residence" value={profile.hostelOrCommute} color="#FF78A8" bg="#FFF0F6" />
                  </div>
                </div>
              )}
            </section>

            {/* Report History */}
            <section className="bg-white rounded-[26px] border border-[#ECE9F6] shadow-[var(--shadow-soft)] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="font-display font-extrabold text-lg text-[#242238]">
                    Your report history
                  </h2>
                  <p className="text-xs text-[#65627C]">Click any report to view full timeline</p>
                </div>
                <Link
                  to="/report"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#7558F5] hover:text-[#5C3EE0]"
                >
                  New report
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {myReports.length === 0 ? (
                <div className="rounded-2xl bg-[#FAF9FD] border border-[#EBE7F6] p-8 text-center">
                  <BloopMascot mood="encouraging" size="md" className="mx-auto mb-2" />
                  <p className="font-display font-bold text-sm text-[#25233B]">
                    No reports submitted yet
                  </p>
                  <p className="text-xs text-[#666380] mt-1">
                    When you report a campus issue, it will appear right here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myReports.map((issue) => (
                    <button
                      key={issue.id}
                      type="button"
                      onClick={() => setSelectedIssueId(issue.id)}
                      className="w-full text-left rounded-2xl border border-[#ECE9F6] bg-[#FAF9FD] hover:bg-white hover:border-[#D7CCFF] p-4 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="text-[11px] font-extrabold text-[#7558F5]">
                            {issue.code}
                          </span>
                          <CategoryBadge category={issue.category} showIcon={false} />
                          <span className="text-[11px] text-[#8C88A4]">
                            {formatShortDate(issue.submittedAt)}
                          </span>
                        </div>
                        <p className="font-display font-bold text-sm text-[#242238] truncate">
                          {issue.title}
                        </p>
                        <p className="text-xs text-[#65627C] truncate mt-0.5">
                          {issue.building} · {issue.location}
                        </p>
                      </div>
                      <StatusBadge status={issue.status} size="xs" />
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right 5 cols: Account Settings */}
          <div className="lg:col-span-5 space-y-6 min-w-0">
            <section className="bg-white rounded-[26px] border border-[#ECE9F6] shadow-[var(--shadow-soft)] p-5 sm:p-6 space-y-5">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#7558F5]" />
                <h2 className="font-display font-extrabold text-lg text-[#242238]">
                  Notifications
                </h2>
              </div>
              <div className="space-y-3">
                <ToggleRow
                  label="Status update alerts"
                  description="Get notified when a report moves to In Progress or Resolved."
                  checked={profile.settings.statusNotifications}
                  onChange={(checked) => updateSettings({ statusNotifications: checked })}
                />
                <ToggleRow
                  label="Campus pulse announcements"
                  description="Scheduled maintenance, Wi-Fi upgrades, and water audits."
                  checked={profile.settings.campusAlerts}
                  onChange={(checked) => updateSettings({ campusAlerts: checked })}
                />
                <ToggleRow
                  label="Weekly campus digest"
                  description="Friendly Friday recap of resolved issues in your blocks."
                  checked={profile.settings.weeklyDigest}
                  onChange={(checked) => updateSettings({ weeklyDigest: checked })}
                />
              </div>

              <div className="pt-4 border-t border-[#F0EDF8] space-y-3">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#7558F5]" />
                  <h2 className="font-display font-extrabold text-lg text-[#242238]">
                    Preferences
                  </h2>
                </div>
                <ToggleRow
                  label="Compact report cards"
                  description="Hide preview banners for faster scanning on Dashboard & Track."
                  checked={profile.settings.compactCards}
                  onChange={(checked) => updateSettings({ compactCards: checked })}
                />
                <ToggleRow
                  label="Reduce motion"
                  description="Minimize floating blob and pop animations across BLOOP."
                  checked={profile.settings.reduceMotion}
                  onChange={(checked) => updateSettings({ reduceMotion: checked })}
                />
              </div>
            </section>

            {/* Account controls — cohesive light card */}
            <section className="rounded-[26px] bg-white border border-[#EBE7F6] shadow-[var(--shadow-soft)] p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-[#EFEAFF] text-[#7558F5] flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </span>
                <h2 className="font-display font-bold text-base text-[#25233B]">
                  Account &amp; Session
                </h2>
              </div>
              <p className="text-xs text-[#666380] leading-relaxed">
                Signed in as <strong className="text-[#25233B]">{profile.email}</strong>. Log out
                anytime when using a shared campus device.
              </p>
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#FFF0F5] hover:bg-[#FFE0EB] border border-[#FFD1E2] text-[#C52E64] text-xs font-bold transition-colors cursor-pointer"
                >
                  Log out of account
                </button>
                {authMode === 'local-demo' && (
                  <button
                    type="button"
                    onClick={resetDemoData}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#F8F7FC] hover:bg-[#EFEAFF] border border-[#EBE7F6] text-[#5A5775] text-xs font-bold transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reset sample reports
                  </button>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>

      <IssueDetailModal
        issueId={selectedIssueId}
        onClose={() => setSelectedIssueId(null)}
      />
    </AppLayout>
  )
}

function InfoTile({
  icon: Icon,
  label,
  value,
  color,
  bg,
}: {
  icon: typeof Mail
  label: string
  value: string
  color: string
  bg: string
}) {
  return (
    <div className="rounded-2xl border border-[#ECE9F6] bg-white p-3.5 flex items-center gap-3 min-w-0">
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
        style={{ backgroundColor: bg, color }}
      >
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0">
        <div className="text-[11px] font-semibold text-[#7A7694]">{label}</div>
        <div className="text-xs sm:text-[13px] font-bold text-[#242238] truncate">{value}</div>
      </div>
    </div>
  )
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  description: string
  checked: boolean
  onChange: (next: boolean) => void
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <div className="min-w-0">
        <p className="font-display font-bold text-sm text-[#242238]">{label}</p>
        <p className="text-xs text-[#65627C] mt-0.5 leading-relaxed">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          'w-12 h-7 rounded-full p-1 transition-colors shrink-0 cursor-pointer flex items-center',
          checked ? 'bg-[#7558F5] justify-end' : 'bg-[#DDD8EE] justify-start',
        )}
      >
        <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
      </button>
    </div>
  )
}

