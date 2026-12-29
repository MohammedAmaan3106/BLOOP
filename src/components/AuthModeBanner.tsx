import { Database, ShieldAlert } from 'lucide-react'
import { useBloop } from '../hooks/useBloopStore'
import { cn } from '../utils/formatters'

export function AuthModeBanner({
  dark = false,
  className,
}: {
  dark?: boolean
  className?: string
}) {
  const { authMode } = useBloop()

  if (authMode === 'supabase') {
    return (
      <div
        className={cn(
          'rounded-2xl border px-3.5 py-2.5 flex items-start gap-2.5 text-xs',
          dark
            ? 'bg-[#48C78E]/15 border-[#48C78E]/30 text-[#9BF0C9]'
            : 'bg-[#E9FAF2] border-[#BDEFD7] text-[#1B7B50]',
          className,
        )}
      >
        <Database className="w-4 h-4 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Live Supabase mode</strong> — Authentication, roles, and Row Level Security are
          enforced by your Supabase backend.
        </p>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'rounded-2xl border px-3.5 py-2.5 flex items-start gap-2.5 text-xs',
        dark
          ? 'bg-[#FFD166]/12 border-[#FFD166]/30 text-[#FFE199]'
          : 'bg-[#FFF8E6] border-[#FCE49D] text-[#8A5B00]',
        className,
      )}
    >
      <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
      <p className="leading-relaxed">
        <strong>Local Demo Auth mode</strong> — Supabase env vars aren’t set. Accounts &amp;
        sessions persist in <code className="font-mono">localStorage</code> only (not real backend
        security).
      </p>
    </div>
  )
}

