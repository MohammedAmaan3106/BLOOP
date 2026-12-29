import { useId } from 'react'
import { cn } from '../utils/formatters'

export type MascotMood = 'waving' | 'celebrating' | 'thinking' | 'encouraging'

interface BloopMascotProps {
  mood?: MascotMood
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  animate?: boolean
  className?: string
  label?: string
}

const SIZE_MAP: Record<NonNullable<BloopMascotProps['size']>, string> = {
  xs: 'w-10 h-10',
  sm: 'w-14 h-14',
  md: 'w-20 h-20',
  lg: 'w-28 h-28',
  xl: 'w-36 h-36',
}

/**
 * BLOOP's friendly blue-purple blob mascot.
 * Designed to feel charming, modern, and refined — never childish.
 */
export function BloopMascot({
  mood = 'waving',
  size = 'md',
  animate = true,
  className,
  label = 'BLOOP mascot',
}: BloopMascotProps) {
  const uid = useId().replace(/:/g, '')
  const bodyGradId = `bloop-body-${uid}`
  const shineGradId = `bloop-shine-${uid}`

  const motionClass = !animate
    ? ''
    : mood === 'celebrating'
      ? 'animate-mascot-celebrate'
      : 'animate-mascot-bob'

  return (
    <div
      className={cn('inline-flex items-center justify-center shrink-0 select-none', SIZE_MAP[size], className)}
      role="img"
      aria-label={label}
    >
      <svg
        viewBox="0 0 120 120"
        fill="none"
        className={cn('w-full h-full drop-shadow-[0_10px_18px_rgba(117,88,245,0.22)]', motionClass)}
      >
        <defs>
          <linearGradient id={bodyGradId} x1="18" y1="14" x2="100" y2="106" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8E75FF" />
            <stop offset="52%" stopColor="#7058F5" />
            <stop offset="100%" stopColor="#4C8DFF" />
          </linearGradient>
          <radialGradient id={shineGradId} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(42 36) rotate(50) scale(38 24)">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ground shadow */}
        <ellipse cx="60" cy="108" rx="30" ry="6" fill="#7558F5" fillOpacity="0.14" />

        {/* Mood-specific ambient sparkles */}
        {mood === 'celebrating' && (
          <g>
            <path d="M18 28L21 35L28 38L21 41L18 48L15 41L8 38L15 35L18 28Z" fill="#FFD166" />
            <circle cx="101" cy="30" r="5" fill="#FF78A8" />
            <rect x="96" y="48" width="9" height="4.5" rx="2.25" transform="rotate(-28 96 48)" fill="#38B87E" />
            <circle cx="28" cy="16" r="3.5" fill="#4C8DFF" />
            <path d="M90 15L92 20L97 22L92 24L90 29L88 24L83 22L88 20L90 15Z" fill="#FFD166" />
          </g>
        )}

        {mood === 'waving' && (
          <g>
            <circle cx="98" cy="24" r="5.5" fill="#FFD166" />
            <circle cx="108" cy="38" r="3" fill="#FF78A8" />
          </g>
        )}

        {mood === 'thinking' && (
          <g>
            <circle cx="96" cy="24" r="7.5" fill="#EFEAFF" stroke="#C9BCFF" strokeWidth="2" />
            <circle cx="96" cy="24" r="2.2" fill="#7558F5" />
            <circle cx="84" cy="35" r="3.5" fill="#4C8DFF" fillOpacity="0.55" />
            <circle cx="106" cy="14" r="2.5" fill="#FFD166" />
          </g>
        )}

        {mood === 'encouraging' && (
          <g>
            <path d="M97 20L99.5 26L105.5 28.5L99.5 31L97 37L94.5 31L88.5 28.5L94.5 26L97 20Z" fill="#FFD166" />
            <circle cx="22" cy="30" r="4" fill="#FF78A8" fillOpacity="0.85" />
          </g>
        )}

        {/* Arms behind / beside body */}
        {mood === 'waving' && (
          <g className={animate ? 'animate-mascot-wave' : ''}>
            <path
              d="M27 72C19 66 13 55 18 48C22 43 30 49 32 59"
              fill="#6C66F5"
              stroke="#5A45DF"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>
        )}

        {mood === 'celebrating' && (
          <g>
            <path
              d="M26 68C16 56 14 44 21 41C27 38 33 49 34 60"
              fill="#6C66F5"
            />
            <path
              d="M94 68C104 56 106 44 99 41C93 38 87 49 86 60"
              fill="#4C8DFF"
            />
          </g>
        )}

        {mood === 'encouraging' && (
          <g>
            <circle cx="98" cy="70" r="11" fill="#38B87E" stroke="#FFFFFF" strokeWidth="3" />
            <path d="M93.5 70L96.8 73.5L103 66.8" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}

        {/* Main squishy rounded blob body */}
        <path
          d="M60 18C81.5 18 98 31.5 99.5 57C101 82.5 85 101 60.5 102C36 103 20 84.5 21.5 59C23 33.5 38.5 18 60 18Z"
          fill={`url(#${bodyGradId})`}
        />
        {/* Top soft highlight */}
        <path
          d="M60 18C81.5 18 98 31.5 99.5 57C101 82.5 85 101 60.5 102C36 103 20 84.5 21.5 59C23 33.5 38.5 18 60 18Z"
          fill={`url(#${shineGradId})`}
        />
        {/* Tiny crown droplet crest */}
        <circle cx="60" cy="18" r="5" fill="#8E75FF" />
        <ellipse cx="44" cy="34" rx="8" ry="4.5" transform="rotate(-24 44 34)" fill="#FFFFFF" fillOpacity="0.32" />

        {/* Rosy cheeks */}
        <ellipse cx="38" cy="68" rx="6.5" ry="3.8" fill="#FF78A8" fillOpacity="0.5" />
        <ellipse cx="82" cy="68" rx="6.5" ry="3.8" fill="#FF78A8" fillOpacity="0.5" />

        {/* Facial expressions by mood */}
        {mood === 'waving' && (
          <g>
            <circle cx="46" cy="56" r="8" fill="#FFFFFF" />
            <circle cx="74" cy="56" r="8" fill="#FFFFFF" />
            <circle cx="47.5" cy="56.5" r="4" fill="#25233B" />
            <circle cx="75.5" cy="56.5" r="4" fill="#25233B" />
            <circle cx="49" cy="54.8" r="1.4" fill="#FFFFFF" />
            <circle cx="77" cy="54.8" r="1.4" fill="#FFFFFF" />
            <path d="M49 71C53 77 67 77 71 71" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}

        {mood === 'celebrating' && (
          <g>
            <path d="M39 58C42 50 51 50 54 58" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M66 58C69 50 78 50 81 58" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M46 69C49 81 71 81 74 69H46Z" fill="#FFFFFF" />
            <path d="M52 75C56 78 64 78 68 75" stroke="#FF78A8" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        )}

        {mood === 'thinking' && (
          <g>
            <circle cx="46" cy="55" r="7.5" fill="#FFFFFF" />
            <circle cx="74" cy="55" r="7.5" fill="#FFFFFF" />
            <circle cx="48.5" cy="52.5" r="3.8" fill="#25233B" />
            <circle cx="76.5" cy="52.5" r="3.8" fill="#25233B" />
            <circle cx="49.7" cy="51.2" r="1.2" fill="#FFFFFF" />
            <circle cx="77.7" cy="51.2" r="1.2" fill="#FFFFFF" />
            <path d="M67 43C70 40.5 76 40.5 79 43" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeOpacity="0.9" />
            <path d="M53 73C56.5 71 62 71.5 65 73.5" stroke="#FFFFFF" strokeWidth="3.8" strokeLinecap="round" />
            {/* Tiny resting hand under chin */}
            <circle cx="74" cy="80" r="6.5" fill="#8E75FF" stroke="#FFFFFF" strokeWidth="2" />
          </g>
        )}

        {mood === 'encouraging' && (
          <g>
            <circle cx="46" cy="56" r="8" fill="#FFFFFF" />
            <circle cx="47.5" cy="56.5" r="4" fill="#25233B" />
            <circle cx="49" cy="54.8" r="1.4" fill="#FFFFFF" />
            {/* Friendly wink */}
            <path d="M67 56C70 51 77 51 80 56" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M49 71C53.5 77.5 66.5 77.5 71 71" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}
      </svg>
    </div>
  )
}

