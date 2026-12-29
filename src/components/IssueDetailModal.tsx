import { useEffect, useState } from 'react'
import {
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquarePlus,
  Send,
  ShieldCheck,
  Trash2,
  User,
  Wrench,
  X,
} from 'lucide-react'
import { CategoryIllustration } from '../assets/illustrations'
import { useBloop } from '../hooks/useBloopStore'
import { STAFF_ASSIGNEES, STATUSES, STATUS_META } from '../utils/constants'
import { cn, formatDateTime, formatShortDate } from '../utils/formatters'
import type { CampusIssue, IssueStatus } from '../utils/types'
import { CategoryBadge, PriorityBadge, StatusBadge } from './StatusBadge'

interface IssueDetailModalProps {
  issueId: string | null
  onClose: () => void
  isAdmin?: boolean
}

export function IssueDetailModal({ issueId, onClose, isAdmin = false }: IssueDetailModalProps) {
  const {
    issues,
    currentUser,
    addIssueComment,
    updateIssueStatus,
    updateIssueAdminNotes,
    updateIssueAssignee,
    deleteOwnPendingIssue,
  } = useBloop()

  const [comment, setComment] = useState('')
  const [adminNoteDraft, setAdminNoteDraft] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const issue: CampusIssue | undefined = issues.find((i) => i.id === issueId)

  useEffect(() => {
    setAdminNoteDraft(issue?.adminNotes || '')
    setConfirmDelete(false)
  }, [issue?.id, issue?.adminNotes])

  if (!issue) return null

  const canAdminManage = isAdmin && currentUser?.role === 'admin'
  const canStudentDelete =
    !canAdminManage &&
    currentUser?.role === 'student' &&
    issue.studentId === currentUser.id &&
    issue.status === 'Pending'

  const currentStep = STATUS_META[issue.status].stepIndex
  const progressSteps: Array<{ status: IssueStatus; label: string; desc: string }> = [
    { status: 'Pending', label: 'Reported', desc: 'Received in queue' },
    { status: 'In Progress', label: 'In Progress', desc: 'Crew assigned & fixing' },
    { status: 'Resolved', label: 'Resolved', desc: 'Verified & closed' },
  ]

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!comment.trim()) return
    await addIssueComment(issue.id, comment)
    setComment('')
  }

  const handleStatusChange = async (nextStatus: IssueStatus) => {
    await updateIssueStatus(issue.id, nextStatus, adminNoteDraft)
  }

  const handleSaveNotes = async () => {
    await updateIssueAdminNotes(issue.id, adminNoteDraft)
  }

  const handleDelete = async () => {
    const ok = await deleteOwnPendingIssue(issue.id)
    if (ok) onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#2E2A4A]/35 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="issue-detail-title"
    >
      <div
        className="w-full sm:max-w-2xl max-h-[92dvh] bg-white rounded-t-[28px] sm:rounded-[28px] shadow-2xl border border-[#ECE9F6] flex flex-col overflow-hidden animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 pt-5 pb-4 border-b border-[#ECE9F6] shrink-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="text-xs font-extrabold tracking-wide text-[#7558F5] bg-[#EFEAFF] px-2.5 py-0.5 rounded-full">
                {issue.code}
              </span>
              <StatusBadge status={issue.status} size="xs" />
              <PriorityBadge priority={issue.priority} />
            </div>
            <h2
              id="issue-detail-title"
              className="font-display font-extrabold text-lg sm:text-xl text-[#242238] leading-snug"
            >
              {issue.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#65627C] hover:bg-[#F3F1FA] hover:text-[#242238] transition-colors shrink-0 cursor-pointer"
            aria-label="Close issue details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto px-5 sm:px-6 py-5 space-y-6 flex-1">
          {/* Preview banner */}
          <div className="relative h-44 sm:h-52 rounded-2xl overflow-hidden border border-[#ECE9F6] bg-[#F8F7FC]">
            {issue.imageUrl ? (
              <img src={issue.imageUrl} alt={issue.title} className="w-full h-full object-cover" />
            ) : (
              <CategoryIllustration category={issue.category} />
            )}
            <div className="absolute bottom-3 left-3 flex flex-wrap gap-2">
              <CategoryBadge category={issue.category} />
            </div>
          </div>

          {/* Admin action box — cohesive light lavender-blue panel */}
          {canAdminManage && (
            <div className="rounded-2xl bg-gradient-to-br from-[#F3F0FF] via-[#F2F6FF] to-[#EEF4FF] border border-[#D8DEFF] p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-xl bg-[#4C8DFF] text-white flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </span>
                  <span className="font-display font-bold text-sm text-[#25233B]">
                    Status &amp; Resolution Controls
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-white text-[#1D5ED6] border border-[#CBE0FF] text-[10px] font-bold">
                  Admin action
                </span>
              </div>
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-[#5A5775] mb-1.5">
                    Workflow status
                  </label>
                  <div className="grid grid-cols-3 gap-1 bg-white border border-[#DCE3FB] p-1 rounded-xl">
                    {STATUSES.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => void handleStatusChange(st)}
                        className={cn(
                          'min-h-[40px] px-2 py-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap',
                          issue.status === st
                            ? st === 'Resolved'
                              ? 'bg-[#38B87E] text-white shadow-xs'
                              : st === 'In Progress'
                                ? 'bg-[#4C8DFF] text-white shadow-xs'
                                : 'bg-[#F5B72E] text-white shadow-xs'
                            : 'text-[#5A5775] hover:bg-[#F4F2FA] hover:text-[#25233B]',
                        )}
                      >
                        {st === 'In Progress' ? 'Progress' : st}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="admin-assignee-select"
                    className="block text-[11px] font-bold text-[#5A5775] mb-1.5"
                  >
                    Assigned team
                  </label>
                  <select
                    id="admin-assignee-select"
                    value={issue.assignee || 'Unassigned'}
                    onChange={(e) => void updateIssueAssignee(issue.id, e.target.value)}
                    className="min-h-[44px] w-full rounded-xl bg-white border border-[#DCE3FB] px-3 py-2.5 text-xs font-semibold text-[#25233B] outline-none focus:border-[#4C8DFF] focus:ring-2 focus:ring-[#4C8DFF]/15"
                  >
                    {STAFF_ASSIGNEES.map((team) => (
                      <option key={team} value={team}>
                        {team}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="admin-resolution-notes"
                  className="block text-[11px] font-bold text-[#5A5775]"
                >
                  Official resolution notes (visible to the student)
                </label>
                <textarea
                  id="admin-resolution-notes"
                  rows={2}
                  value={adminNoteDraft}
                  onChange={(e) => setAdminNoteDraft(e.target.value)}
                  placeholder="Describe technician action, ETA, or fix confirmation..."
                  className="w-full rounded-xl bg-white border border-[#DCE3FB] px-3.5 py-2.5 text-xs text-[#25233B] placeholder:text-[#9692AD] outline-none focus:border-[#4C8DFF] focus:ring-2 focus:ring-[#4C8DFF]/15 resize-none"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => void handleSaveNotes()}
                    className="min-h-[44px] px-4 py-2 rounded-xl bloop-btn-primary text-xs font-bold cursor-pointer"
                  >
                    Save resolution notes
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Student-visible Administrator Resolution Note */}
          {!canAdminManage && issue.adminNotes && (
            <div className="rounded-2xl bg-[#EFEAFF]/75 border border-[#D7CCFF] p-4 space-y-1">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#5234D6]">
                <ShieldCheck className="w-4 h-4" />
                Administrator Update
              </div>
              <p className="text-sm text-[#242238] leading-relaxed">{issue.adminNotes}</p>
              <p className="text-[11px] text-[#65627C]">
                Last updated {formatDateTime(issue.updatedAt)}
              </p>
            </div>
          )}

          {/* Description */}
          <div>
            <h3 className="font-display font-bold text-sm text-[#242238] mb-1.5">Description</h3>
            <p className="text-sm text-[#4A4763] leading-relaxed">{issue.description}</p>
          </div>

          {/* Meta grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-[#F8F7FC] border border-[#ECE9F6] flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#EFEAFF] text-[#7558F5] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-[#65627C]">Campus location</div>
                <div className="text-xs font-bold text-[#242238] truncate">
                  {issue.building} · {issue.location}
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8F7FC] border border-[#ECE9F6] flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#EBF2FF] text-[#4C8DFF] flex items-center justify-center shrink-0">
                <Wrench className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-[#65627C]">Assigned team</div>
                <div className="text-xs font-bold text-[#242238] truncate">
                  {issue.assignee || 'Unassigned'}
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8F7FC] border border-[#ECE9F6] flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#FFF0F6] text-[#FF78A8] flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-[#65627C]">Reported by</div>
                <div className="text-xs font-bold text-[#242238] truncate">
                  {issue.reportedBy} ({issue.reporterId})
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8F7FC] border border-[#ECE9F6] flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#E9FAF2] text-[#48C78E] flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-[#65627C]">Submitted / Updated</div>
                <div className="text-xs font-bold text-[#242238] truncate">
                  {formatShortDate(issue.submittedAt)} · {formatDateTime(issue.updatedAt)}
                </div>
              </div>
            </div>
          </div>

          {/* Visual 3-stage progress bar */}
          <div className="rounded-2xl border border-[#ECE9F6] p-4 sm:p-5 bg-white">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="font-display font-bold text-sm text-[#242238]">Resolution Progress</h3>
              {canStudentDelete && (
                confirmDelete ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleDelete()}
                      className="px-2.5 py-1 rounded-lg bg-[#D6366C] text-white text-[11px] font-bold cursor-pointer"
                    >
                      Confirm delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="px-2 py-1 rounded-lg bg-[#F4F2FA] text-[#65627C] text-[11px] font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF0F4] text-[#C52E64] text-[11px] font-semibold hover:bg-[#FFE0EA] cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete pending
                  </button>
                )
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 relative">
              <div
                className="absolute top-4 left-[16%] right-[16%] h-1 bg-[#ECE9F6] rounded-full overflow-hidden"
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-[#7558F5] via-[#4C8DFF] to-[#48C78E]"
                  style={{ width: `${currentStep * 50}%` }}
                />
              </div>
              {progressSteps.map((step, index) => {
                const done = index <= currentStep
                return (
                  <div key={step.status} className="relative flex flex-col items-center text-center">
                    <div
                      className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors z-10',
                        done
                          ? step.status === 'Resolved'
                            ? 'bg-[#48C78E] border-[#48C78E] text-white'
                            : 'bg-[#7558F5] border-[#7558F5] text-white'
                          : 'bg-white border-[#DDD8EE] text-[#A09CB5]',
                      )}
                    >
                      {done ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <span className="text-xs font-bold">{index + 1}</span>
                      )}
                    </div>
                    <span
                      className={cn(
                        'text-xs font-bold mt-2',
                        done ? 'text-[#242238]' : 'text-[#8C88A4]',
                      )}
                    >
                      {step.label}
                    </span>
                    <span className="text-[10px] text-[#65627C] hidden sm:block mt-0.5">
                      {step.desc}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Chronological Timeline */}
          <div>
            <h3 className="font-display font-bold text-sm text-[#242238] mb-3.5">
              Activity Timeline
            </h3>
            <div className="space-y-4 pl-2 border-l-2 border-[#EFEAFF] ml-2">
              {issue.timeline.map((evt) => {
                const dotColor =
                  evt.status === 'Resolved'
                    ? '#48C78E'
                    : evt.status === 'In Progress'
                      ? '#4C8DFF'
                      : evt.status === 'Pending'
                        ? '#F5B72E'
                        : '#7558F5'
                return (
                  <div key={evt.id} className="relative pl-5">
                    <span
                      className="w-3 h-3 rounded-full absolute -left-[7px] top-1 ring-4 ring-white"
                      style={{ backgroundColor: dotColor }}
                    />
                    <div className="rounded-2xl bg-[#F8F7FC] border border-[#ECE9F6] p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-display font-bold text-xs sm:text-[13px] text-[#242238]">
                          {evt.title}
                        </span>
                        <span className="text-[11px] font-medium text-[#7A7694]">
                          {formatDateTime(evt.timestamp)}
                        </span>
                      </div>
                      <p className="text-xs text-[#54506D] mt-1 leading-relaxed">
                        {evt.description}
                      </p>
                      <p className="text-[11px] font-semibold text-[#7558F5] mt-1.5">{evt.actor}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Comment composer footer (admin-only timeline updates) */}
        {canAdminManage ? (
          <form
            onSubmit={(e) => void handleCommentSubmit(e)}
            className="px-4 sm:px-6 pt-3.5 pb-safe bg-[#F8F7FC] border-t border-[#ECE9F6] flex items-center gap-2.5 shrink-0"
          >
            <MessageSquarePlus className="w-4 h-4 text-[#7558F5] shrink-0 hidden sm:block" />
            <input
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Post an official update to the student timeline..."
              className="flex-1 min-w-0 min-h-[44px] bg-white border border-[#E5E1F3] rounded-xl px-3.5 py-2.5 text-sm text-[#242238] placeholder:text-[#8E8AA8] outline-none focus:border-[#7558F5] focus:ring-2 focus:ring-[#7558F5]/15"
            />
            <button
              type="submit"
              disabled={!comment.trim()}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7558F5] text-white text-sm font-semibold hover:bg-[#5C3EE0] disabled:opacity-45 disabled:cursor-not-allowed transition-colors shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        ) : (
          <div className="px-4 sm:px-6 pt-3.5 pb-safe bg-[#F8F7FC] border-t border-[#ECE9F6] text-xs font-medium text-[#65627C] text-center shrink-0">
            Official timeline updates are posted by authorized campus administrators.
          </div>
        )}
      </div>
    </div>
  )
}
