import { CATEGORY_META, PRIORITY_META, STATUS_META } from '../utils/constants'
import { cn } from '../utils/formatters'
import type { IssueCategory, IssuePriority, IssueStatus } from '../utils/types'
import { CategoryIcon } from './CategoryIcon'

export function StatusBadge({
  status,
  size = 'sm',
}: {
  status: IssueStatus
  size?: 'xs' | 'sm'
}) {
  const meta = STATUS_META[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-bold border whitespace-nowrap tracking-[0.01em]',
        size === 'xs' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs',
      )}
      style={{
        backgroundColor: meta.bg,
        color: meta.text,
        borderColor: meta.border,
      }}
    >
      <span
        className={cn(
          'w-1.5 h-1.5 rounded-full shrink-0',
          status === 'In Progress' && 'animate-pulse',
        )}
        style={{ backgroundColor: meta.dot }}
      />
      {status}
    </span>
  )
}

export function CategoryBadge({
  category,
  showIcon = true,
}: {
  category: IssueCategory
  showIcon?: boolean
}) {
  const meta = CATEGORY_META[category]
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap"
      style={{
        backgroundColor: meta.softBg,
        color: meta.text,
        borderColor: meta.border,
      }}
    >
      {showIcon && <CategoryIcon category={category} className="w-3.5 h-3.5 shrink-0" />}
      {category}
    </span>
  )
}

export function PriorityBadge({ priority }: { priority: IssuePriority }) {
  const meta = PRIORITY_META[priority]
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-lg text-[11px] font-bold whitespace-nowrap"
      style={{ backgroundColor: meta.bg, color: meta.text }}
    >
      {priority}
    </span>
  )
}

export function DemoBadge({ className }: { className?: string }) {
  // Kept as a no-op export for compatibility; developer labels are hidden in UI.
  void className
  return null
}
