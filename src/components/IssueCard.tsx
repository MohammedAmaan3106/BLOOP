import { ArrowUpRight, Calendar, MapPin, ThumbsUp } from 'lucide-react'
import { CategoryIllustration } from '../assets/illustrations'
import { cn, formatRelativeTime } from '../utils/formatters'
import type { CampusIssue } from '../utils/types'
import { CategoryBadge, StatusBadge } from './StatusBadge'

interface IssueCardProps {
  issue: CampusIssue
  compact?: boolean
  onSelect: (issue: CampusIssue) => void
  onUpvote: (id: string) => void
}

export function IssueCard({ issue, compact = false, onSelect, onUpvote }: IssueCardProps) {
  return (
    <article
      className={cn(
        'group bg-white rounded-[24px] border border-[#EBE7F6] shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-card-hover)] hover:border-[#D9D0FF] hover:-translate-y-1 transition-all duration-200 overflow-hidden flex flex-col',
      )}
    >
      {/* Visual preview */}
      {!compact && (
        <button
          type="button"
          onClick={() => onSelect(issue)}
          className="relative h-36 w-full overflow-hidden bg-[#F4F1FF] text-left cursor-pointer block"
        >
          {issue.imageUrl ? (
            <img
              src={issue.imageUrl}
              alt={issue.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full group-hover:scale-105 transition-transform duration-300">
              <CategoryIllustration category={issue.category} />
            </div>
          )}
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur text-[11px] font-bold text-[#25233B] shadow-xs">
            {issue.code}
          </div>
          {issue.adminNotes && (
            <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#EFEAFF]/95 backdrop-blur text-[#5234D6] text-[10px] font-bold shadow-xs border border-[#DCD2FF]">
              Update posted
            </div>
          )}
        </button>
      )}

      {/* Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <CategoryBadge category={issue.category} />
          <StatusBadge status={issue.status} size="xs" />
        </div>

        <button
          type="button"
          onClick={() => onSelect(issue)}
          className="text-left cursor-pointer group/title"
        >
          <h3 className="font-display font-bold text-[15px] sm:text-base text-[#25233B] group-hover/title:text-[#7558F5] transition-colors line-clamp-2 leading-snug">
            {issue.title}
          </h3>
        </button>

        {!compact && (
          <p className="text-xs sm:text-[13px] text-[#666380] mt-1.5 line-clamp-2 leading-relaxed">
            {issue.description}
          </p>
        )}

        <div className="mt-4 pt-3.5 border-t border-[#F2EFFA] space-y-2 text-xs text-[#666380]">
          <div className="flex items-center gap-1.5 min-w-0">
            <MapPin className="w-3.5 h-3.5 text-[#7558F5] shrink-0" />
            <span className="truncate">
              {issue.building} · {issue.location}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#817D9A]">
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              {formatRelativeTime(issue.submittedAt)}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onUpvote(issue.id)
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer border active:scale-95',
                  issue.upvotedByMe
                    ? 'bg-[#EFEAFF] text-[#5234D6] border-[#D7CCFF]'
                    : 'bg-[#F8F7FC] text-[#666380] border-[#EBE7F6] hover:bg-[#EFEAFF] hover:text-[#7558F5]',
                )}
                aria-label={`Support issue ${issue.code}, ${issue.upvotes} votes`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                {issue.upvotes}
              </button>

              <button
                type="button"
                onClick={() => onSelect(issue)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold text-[#5234D6] bg-[#EFEAFF]/80 hover:bg-[#7558F5] hover:text-white transition-all cursor-pointer active:scale-95"
                aria-label={`View details for ${issue.code}`}
              >
                Details
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
