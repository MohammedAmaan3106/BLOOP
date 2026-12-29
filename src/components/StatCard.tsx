import type { ReactNode } from 'react'
import { cn } from '../utils/formatters'

interface StatCardProps {
  label: string
  value: string | number
  subtext?: string
  icon: ReactNode
  accentBg: string
  accentColor: string
  blobColor?: string
  dark?: boolean
  onClick?: () => void
}

export function StatCard({
  label,
  value,
  subtext,
  icon,
  accentBg,
  accentColor,
  blobColor,
  onClick,
}: StatCardProps) {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'group relative overflow-hidden text-left w-full rounded-[24px] p-5 bg-white border border-[#EBE7F6] text-[#25233B] shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-card-hover)] hover:border-[#D9D0FF] hover:-translate-y-0.5 transition-all duration-200',
        onClick && 'cursor-pointer active:scale-[0.99]',
      )}
    >
      <div
        className="absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-60 group-hover:scale-110 transition-transform duration-300 pointer-events-none"
        style={{ backgroundColor: blobColor || accentBg }}
        aria-hidden="true"
      />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-[#666380]">
            {label}
          </p>
          <p className="font-display font-extrabold text-3xl mt-2 tracking-tight text-[#25233B]">
            {value}
          </p>
          {subtext && (
            <p className="text-xs mt-1.5 text-[#757291]">
              {subtext}
            </p>
          )}
        </div>
        <div
          className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 group-hover:rotate-3"
          style={{ backgroundColor: accentBg, color: accentColor }}
        >
          {icon}
        </div>
      </div>
    </Tag>
  )
}
