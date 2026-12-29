export type UserRole = 'student' | 'admin'

export type IssueCategory =
  | 'Electricity'
  | 'Water'
  | 'Cleanliness'
  | 'Classroom'
  | 'Laboratory'
  | 'Wi-Fi'
  | 'Furniture'
  | 'Other'

export type IssueStatus = 'Pending' | 'In Progress' | 'Resolved'

export type IssuePriority = 'Low' | 'Medium' | 'High'

export interface TimelineEvent {
  id: string
  status: IssueStatus | 'Note'
  title: string
  description: string
  actor: string
  timestamp: string
}

export interface CampusIssue {
  id: string
  code: string
  studentId: string
  title: string
  description: string
  category: IssueCategory
  location: string
  building: string
  status: IssueStatus
  priority: IssuePriority
  adminNotes: string
  submittedAt: string
  updatedAt: string
  reportedBy: string
  reporterId: string
  assignee?: string
  upvotes: number
  upvotedByMe?: boolean
  imageUrl?: string
  illustrationTheme?: IssueCategory
  isMine?: boolean
  timeline: TimelineEvent[]
}

export interface CampusUpdate {
  id: string
  title: string
  summary: string
  category: 'Maintenance' | 'Resolved' | 'Announcement' | 'Schedule'
  date: string
  accent: 'purple' | 'blue' | 'green' | 'yellow' | 'pink'
}

export interface UserSettings {
  statusNotifications: boolean
  campusAlerts: boolean
  weeklyDigest: boolean
  reduceMotion: boolean
  compactCards: boolean
}

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
  department: string
  academicYear: string
  studentId: string
  phone: string
  hostelOrCommute: string
  bio: string
  avatarColor: string
  avatarEmoji: string
  customAvatarUrl?: string
  createdAt: string
  settings: UserSettings
}

export type StudentProfile = AuthUser

export interface ToastItem {
  id: string
  title: string
  message?: string
  variant: 'success' | 'info' | 'warning' | 'error'
}
