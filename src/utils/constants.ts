import type { IssueCategory, IssuePriority, IssueStatus } from './types'

export const CATEGORIES: IssueCategory[] = [
  'Electricity',
  'Water',
  'Cleanliness',
  'Classroom',
  'Laboratory',
  'Wi-Fi',
  'Furniture',
  'Other',
]

export const STATUSES: IssueStatus[] = ['Pending', 'In Progress', 'Resolved']

export const PRIORITIES: IssuePriority[] = ['Low', 'Medium', 'High']

export const CAMPUS_BUILDINGS: string[] = [
  'Academic Block A',
  'Academic Block B',
  'Science & Lab Wing',
  'Central Library',
  'Innovation Hub',
  'Main Auditorium',
  'Hostel Block C',
  'Student Cafeteria',
  'Sports Complex',
  'Admin Annex',
]

export const STAFF_ASSIGNEES: string[] = [
  'Unassigned',
  'Facilities Team A',
  'Electrical Crew',
  'Plumbing & Water Ops',
  'Housekeeping Unit',
  'Campus IT & Network',
  'Lab Maintenance Team',
  'Carpentry & Assets',
]

export interface CategoryMeta {
  color: string
  softBg: string
  border: string
  text: string
  description: string
}

export const CATEGORY_META: Record<IssueCategory, CategoryMeta> = {
  Electricity: {
    color: '#F59E0B',
    softBg: '#FFF8E6',
    border: '#FDE6A6',
    text: '#9A6700',
    description: 'Fans, lights, sockets, power cuts',
  },
  Water: {
    color: '#4C8DFF',
    softBg: '#EBF2FF',
    border: '#C9DCFF',
    text: '#1D5ED6',
    description: 'Coolers, leaks, supply pressure',
  },
  Cleanliness: {
    color: '#48C78E',
    softBg: '#E9FAF2',
    border: '#BDEFD7',
    text: '#1F7A52',
    description: 'Washrooms, spills, waste bins',
  },
  Classroom: {
    color: '#7558F5',
    softBg: '#EFEAFF',
    border: '#D7CCFF',
    text: '#5234D6',
    description: 'Projectors, boards, AC, mics',
  },
  Laboratory: {
    color: '#FF78A8',
    softBg: '#FFF0F6',
    border: '#FFD1E2',
    text: '#B8336A',
    description: 'Bench equipment, safety gear, PCs',
  },
  'Wi-Fi': {
    color: '#06B6D4',
    softBg: '#ECFEFF',
    border: '#BAEAF5',
    text: '#0E7490',
    description: 'Dead zones, slow speed, routers',
  },
  Furniture: {
    color: '#8B5CF6',
    softBg: '#F4F0FF',
    border: '#DFD4FF',
    text: '#6035C9',
    description: 'Desks, chairs, doors, lockers',
  },
  Other: {
    color: '#6B7280',
    softBg: '#F3F4F6',
    border: '#E5E7EB',
    text: '#4B5563',
    description: 'Anything else around campus',
  },
}

export const STATUS_META: Record<
  IssueStatus,
  { bg: string; text: string; dot: string; border: string; stepIndex: number }
> = {
  Pending: {
    bg: '#FFF8E6',
    text: '#9A6700',
    dot: '#F5B72E',
    border: '#FCE49D',
    stepIndex: 0,
  },
  'In Progress': {
    bg: '#EBF2FF',
    text: '#1F5ED1',
    dot: '#4C8DFF',
    border: '#C6DCFF',
    stepIndex: 1,
  },
  Resolved: {
    bg: '#E9FAF2',
    text: '#1B7B50',
    dot: '#48C78E',
    border: '#B8EBD4',
    stepIndex: 2,
  },
}

export const PRIORITY_META: Record<IssuePriority, { bg: string; text: string }> = {
  Low: { bg: '#F1F2F8', text: '#5A5872' },
  Medium: { bg: '#FFF5E0', text: '#9E6A00' },
  High: { bg: '#FFF0F4', text: '#C52E64' },
}

export const AVATAR_PALETTES = [
  { color: '#7558F5', emoji: '🚀', label: 'Cosmic' },
  { color: '#4C8DFF', emoji: '🎧', label: 'Sky' },
  { color: '#FF78A8', emoji: '✨', label: 'Berry' },
  { color: '#48C78E', emoji: '🌿', label: 'Mint' },
  { color: '#F5A623', emoji: '⚡', label: 'Solar' },
]

export const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Information Technology',
  'Architecture & Design',
  'Business & Management',
  'Biotechnology',
  'Physics & Applied Sciences',
]

export const ACADEMIC_YEARS = [
  '1st Year (Freshman)',
  '2nd Year (Sophomore)',
  '3rd Year (Junior)',
  '4th Year (Senior)',
  'Postgraduate',
]

