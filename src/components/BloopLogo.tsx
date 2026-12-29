import { useId } from 'react'
import { cn } from '../utils/formatters'

interface BloopLogoProps {
  variant?: 'default' | 'light'
  size?: 'sm' | 'md' | 'lg'
  showTagline?: boolean
  className?: string
}

export function BloopLogo({
  variant = 'default',
  size = 'md',
  showTagline = false,
  className,
}: BloopLogoProps) {
  const uid = useId().replace(/:/g, '')
  const gradId = `bloop-logo-grad-${uid}`

  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-9 h-9',
    lg: 'w-11 h-11',
  }

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  }

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none shrink-0', className)}>
      <div className={cn('relative shrink-0', iconSizes[size])}>
        <svg viewBox="0 0 48 48" fill="none" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <defs>
            <linearGradient id={gradId} x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8E75FF" />
              <stop offset="55%" stopColor="#7558F5" />
              <stop offset="100%" stopColor="#4C8DFF" />
            </linearGradient>
          </defs>
          <path
            d="M24 4C34.5 4 43 10.6 43.8 21.8C44.6 33 36.4 43.2 24.4 44C12.4 44.8 3.6 35.6 4.4 23.8C5.2 12 13.5 4 24 4Z"
            fill={`url(#${gradId})`}
          />
          <circle cx="18" cy="21" r="3.8" fill="#FFFFFF" />
          <circle cx="30" cy="21" r="3.8" fill="#FFFFFF" />
          <circle cx="19.1" cy="21" r="1.7" fill="#25233B" />
          <circle cx="31.1" cy="21" r="1.7" fill="#25233B" />
          <path
            d="M18 30C20.2 33 27.8 33 30 30"
            stroke="#FFFFFF"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="37.5" cy="10.5" r="4.6" fill="#FFD166" />
          <circle cx="10.5" cy="36.5" r="3.4" fill="#FF78A8" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            'font-display font-extrabold tracking-[-0.04em] inline-flex items-baseline',
            textSizes[size],
            variant === 'light' ? 'text-white' : 'text-[#25233B]',
          )}
        >
          <span>BL</span>
          <span className="relative inline-flex items-center">
            <span className={variant === 'light' ? 'text-[#B4A3FF]' : 'text-[#7558F5]'}>O</span>
            <span className={variant === 'light' ? 'text-[#FFD166]' : 'text-[#4C8DFF]'}>O</span>
          </span>
          <span>P</span>
          <span
            className="ml-0.5 inline-block w-1.5 h-1.5 rounded-full bg-[#38B87E]"
            aria-hidden="true"
          />
        </span>
        {showTagline && (
          <span
            className={cn(
              'text-[10px] font-semibold tracking-wide mt-1',
              variant === 'light' ? 'text-white/75' : 'text-[#666380]',
            )}
          >
            See it. Report it. Fix it.
          </span>
        )}
      </div>
    </div>
  )
}
