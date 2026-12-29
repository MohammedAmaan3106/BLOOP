import {
  Armchair,
  Droplets,
  FlaskConical,
  MoreHorizontal,
  Presentation,
  Sparkles,
  Wifi,
  Zap,
} from 'lucide-react'
import type { IssueCategory } from '../utils/types'

export function CategoryIcon({
  category,
  className = 'w-4 h-4',
}: {
  category: IssueCategory
  className?: string
}) {
  switch (category) {
    case 'Electricity':
      return <Zap className={className} />
    case 'Water':
      return <Droplets className={className} />
    case 'Cleanliness':
      return <Sparkles className={className} />
    case 'Classroom':
      return <Presentation className={className} />
    case 'Laboratory':
      return <FlaskConical className={className} />
    case 'Wi-Fi':
      return <Wifi className={className} />
    case 'Furniture':
      return <Armchair className={className} />
    default:
      return <MoreHorizontal className={className} />
  }
}

