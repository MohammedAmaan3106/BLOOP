import { BloopMascot } from '../components/BloopMascot'
import type { IssueCategory } from '../utils/types'

/**
 * Playful abstract SVG spot illustrations used for issue previews (when no photo
 * is uploaded), empty states, and landing-page visual polish.
 */
export function CategoryIllustration({
  category,
  className = 'w-full h-full',
}: {
  category: IssueCategory
  className?: string
}) {
  switch (category) {
    case 'Electricity':
      return (
        <svg viewBox="0 0 320 180" fill="none" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#FFF8E6" />
          <circle cx="268" cy="36" r="56" fill="#FFD166" fillOpacity="0.45" />
          <circle cx="52" cy="148" r="46" fill="#FF78A8" fillOpacity="0.16" />
          <rect x="82" y="34" width="156" height="10" rx="5" fill="#25233B" fillOpacity="0.1" />
          <path d="M160 44V86" stroke="#25233B" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.25" />
          <circle cx="160" cy="90" r="14" fill="#FFD166" />
          <path d="M148 92L98 112" stroke="#25233B" strokeWidth="8" strokeLinecap="round" strokeOpacity="0.82" />
          <path d="M172 92L222 112" stroke="#25233B" strokeWidth="8" strokeLinecap="round" strokeOpacity="0.82" />
          <path d="M160 104V132" stroke="#25233B" strokeWidth="8" strokeLinecap="round" strokeOpacity="0.82" />
          <path d="M238 66L226 88H240L230 112" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="96" cy="52" r="7" fill="#7558F5" fillOpacity="0.35" />
        </svg>
      )
    case 'Water':
      return (
        <svg viewBox="0 0 320 180" fill="none" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#EBF2FF" />
          <circle cx="66" cy="38" r="52" fill="#4C8DFF" fillOpacity="0.2" />
          <path d="M0 144C52 124 98 164 160 144C222 124 270 162 320 140V180H0V144Z" fill="#4C8DFF" fillOpacity="0.26" />
          <path d="M160 36C160 36 122 84 122 108C122 129 139 146 160 146C181 146 198 129 198 108C198 84 160 36 160 36Z" fill="#4C8DFF" />
          <path d="M144 106C144 116 150 124 159 126" stroke="white" strokeWidth="5" strokeLinecap="round" strokeOpacity="0.7" />
          <circle cx="226" cy="70" r="10" fill="#38B87E" fillOpacity="0.5" />
          <circle cx="242" cy="96" r="6" fill="#7558F5" fillOpacity="0.3" />
          <circle cx="96" cy="96" r="7" fill="#FFD166" fillOpacity="0.75" />
        </svg>
      )
    case 'Cleanliness':
      return (
        <svg viewBox="0 0 320 180" fill="none" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#E9FAF2" />
          <circle cx="262" cy="136" r="58" fill="#38B87E" fillOpacity="0.25" />
          <circle cx="64" cy="40" r="40" fill="#FFD166" fillOpacity="0.28" />
          <rect x="118" y="64" width="84" height="82" rx="18" fill="#38B87E" />
          <rect x="112" y="54" width="96" height="16" rx="8" fill="#25233B" fillOpacity="0.82" />
          <path d="M142 86V124M160 86V124M178 86V124" stroke="white" strokeWidth="5" strokeLinecap="round" strokeOpacity="0.65" />
          <path d="M236 44L240 54L250 58L240 62L236 72L232 62L222 58L232 54L236 44Z" fill="#7558F5" />
          <path d="M84 94L87 101L94 104L87 107L84 114L81 107L74 104L81 101L84 94Z" fill="#FF78A8" />
        </svg>
      )
    case 'Classroom':
      return (
        <svg viewBox="0 0 320 180" fill="none" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#EFEAFF" />
          <circle cx="260" cy="42" r="50" fill="#7558F5" fillOpacity="0.18" />
          <circle cx="52" cy="146" r="44" fill="#4C8DFF" fillOpacity="0.18" />
          <rect x="66" y="42" width="188" height="96" rx="18" fill="white" />
          <rect x="82" y="58" width="156" height="64" rx="10" fill="#3B3663" />
          <rect x="98" y="74" width="68" height="8" rx="4" fill="#FFD166" />
          <rect x="98" y="90" width="98" height="6" rx="3" fill="#4C8DFF" fillOpacity="0.85" />
          <rect x="98" y="102" width="52" height="6" rx="3" fill="#38B87E" fillOpacity="0.95" />
          <circle cx="218" cy="86" r="14" fill="#7558F5" />
          <circle cx="218" cy="86" r="5" fill="white" />
        </svg>
      )
    case 'Laboratory':
      return (
        <svg viewBox="0 0 320 180" fill="none" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#FFF0F6" />
          <circle cx="62" cy="48" r="46" fill="#FF78A8" fillOpacity="0.22" />
          <circle cx="266" cy="140" r="54" fill="#7558F5" fillOpacity="0.14" />
          <path d="M142 36H178M148 36V76L116 132C112 139 117 148 125 148H195C203 148 208 139 204 132L172 76V36" fill="white" stroke="#25233B" strokeWidth="4" strokeOpacity="0.8" strokeLinejoin="round" />
          <path d="M128 114L122 128C119 133 123 140 129 140H191C197 140 201 133 198 128L192 114H128Z" fill="#FF78A8" />
          <circle cx="152" cy="100" r="7" fill="#7558F5" fillOpacity="0.65" />
          <circle cx="170" cy="84" r="5" fill="#4C8DFF" fillOpacity="0.7" />
          <circle cx="158" cy="62" r="4" fill="#FFD166" />
        </svg>
      )
    case 'Wi-Fi':
      return (
        <svg viewBox="0 0 320 180" fill="none" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#ECFEFF" />
          <circle cx="256" cy="44" r="56" fill="#06B6D4" fillOpacity="0.16" />
          <circle cx="62" cy="138" r="44" fill="#7558F5" fillOpacity="0.14" />
          <path d="M92 78C130 46 190 46 228 78" stroke="#06B6D4" strokeWidth="10" strokeLinecap="round" strokeOpacity="0.35" />
          <path d="M116 102C141 80 179 80 204 102" stroke="#06B6D4" strokeWidth="10" strokeLinecap="round" strokeOpacity="0.65" />
          <path d="M140 124C152 114 168 114 180 124" stroke="#7558F5" strokeWidth="10" strokeLinecap="round" />
          <circle cx="160" cy="144" r="10" fill="#25233B" />
        </svg>
      )
    case 'Furniture':
      return (
        <svg viewBox="0 0 320 180" fill="none" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#F4F0FF" />
          <circle cx="70" cy="54" r="46" fill="#8B5CF6" fillOpacity="0.18" />
          <circle cx="252" cy="136" r="48" fill="#FFD166" fillOpacity="0.26" />
          <rect x="86" y="76" width="148" height="18" rx="9" fill="#8B5CF6" />
          <rect x="100" y="94" width="14" height="54" rx="7" fill="#25233B" fillOpacity="0.82" />
          <rect x="206" y="94" width="14" height="54" rx="7" fill="#25233B" fillOpacity="0.82" />
          <rect x="128" y="48" width="64" height="18" rx="6" fill="#38B87E" />
          <circle cx="242" cy="52" r="9" fill="#FF78A8" />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 320 180" fill="none" className={className} aria-hidden="true">
          <rect width="320" height="180" fill="#F3F2FA" />
          <circle cx="106" cy="86" r="42" fill="#7558F5" fillOpacity="0.2" />
          <circle cx="204" cy="96" r="38" fill="#FF78A8" fillOpacity="0.24" />
          <circle cx="164" cy="70" r="32" fill="#FFD166" fillOpacity="0.4" />
          <rect x="124" y="54" width="72" height="72" rx="22" fill="#7558F5" />
          <circle cx="160" cy="82" r="8" fill="white" />
          <rect x="155" y="96" width="10" height="16" rx="5" fill="white" />
        </svg>
      )
  }
}

export function EmptyStateIllustration() {
  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative">
        <div
          className="absolute inset-0 -m-3 rounded-full bg-gradient-to-br from-[#EFEAFF] to-[#EBF2FF] blur-md opacity-90"
          aria-hidden="true"
        />
        <BloopMascot mood="thinking" size="xl" className="relative" label="BLOOP mascot looking around" />
      </div>
    </div>
  )
}

export function HeroCampusGraphic() {
  return (
    <div className="relative w-full max-w-[520px] mx-auto select-none">
      {/* Organic ambient blobs */}
      <div
        className="absolute -top-6 -left-6 w-48 h-48 bg-[#EFEAFF] animate-blob-morph opacity-90 -z-10"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-6 -right-4 w-44 h-44 bg-[#EBF2FF] animate-blob-morph opacity-90 -z-10"
        style={{ animationDelay: '-3s' }}
        aria-hidden="true"
      />
      <div
        className="absolute top-12 right-6 w-12 h-12 rounded-2xl bg-[#FFD166]/80 rotate-12 animate-float-reverse -z-10"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-14 left-4 w-8 h-8 rounded-full bg-[#FF78A8]/70 animate-float-slow -z-10"
        aria-hidden="true"
      />

      {/* Main preview card */}
      <div className="relative bg-white rounded-[30px] border border-[#EBE7F6] shadow-[0_26px_64px_-22px_rgba(117,88,245,0.24)] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF78A8]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FFD166]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#38B87E]" />
            <span className="ml-2 text-xs font-semibold text-[#666380]">Campus Pulse</span>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#E9FAF2] text-[#1B7B50] text-[11px] font-bold">
            Active
          </span>
        </div>

        {/* Highlight issue preview */}
        <div className="rounded-2xl overflow-hidden border border-[#EBE7F6] bg-[#F7F6FC] mb-4">
          <div className="h-32 sm:h-36 w-full relative">
            <CategoryIllustration category="Classroom" />
            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur text-[11px] font-bold text-[#7558F5] shadow-xs">
              BLP-204
            </div>
            <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#EBF2FF] text-[#1F5ED1] text-[11px] font-semibold flex items-center gap-1.5 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4C8DFF]" />
              In Progress
            </div>
          </div>
          <div className="p-4 bg-white">
            <p className="font-display font-bold text-sm sm:text-base text-[#25233B]">
              Projector flickering in Lecture Hall 204
            </p>
            <p className="text-xs text-[#666380] mt-1">
              Academic Block A · Facilities Team A
            </p>
            <div className="mt-3.5 flex items-center gap-2">
              <div className="flex-1 h-2 rounded-full bg-[#EFEAFF] overflow-hidden">
                <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#7558F5] to-[#4C8DFF]" />
              </div>
              <span className="text-[11px] font-bold text-[#7558F5]">66%</span>
            </div>
          </div>
        </div>

        {/* Two compact highlight cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-2xl bg-[#E9FAF2]/80 border border-[#C6F0DC]">
            <div className="text-[11px] font-semibold text-[#1B7B50]">Clear workflow</div>
            <div className="font-display font-extrabold text-lg text-[#25233B] mt-1">Live status</div>
            <div className="text-[11px] text-[#4C6B5B] mt-0.5">Pending → Resolved</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#EFEAFF]/80 border border-[#DCD2FF]">
            <div className="text-[11px] font-semibold text-[#5234D6]">Fast tracking</div>
            <div className="font-display font-extrabold text-xl text-[#25233B] mt-1">3 steps</div>
            <div className="text-[11px] text-[#5B5580] mt-0.5">See · Report · Fix</div>
          </div>
        </div>
      </div>

      {/* Floating resolved toast */}
      <div className="hidden sm:flex items-center gap-2.5 bg-white rounded-2xl border border-[#EBE7F6] shadow-[0_14px_30px_-12px_rgba(85,70,155,0.2)] px-3.5 py-2.5 absolute -left-8 bottom-12 animate-float-slow">
        <span className="w-8 h-8 rounded-xl bg-[#38B87E] text-white flex items-center justify-center text-sm font-bold">
          ✓
        </span>
        <div>
          <div className="text-xs font-bold text-[#25233B]">Water cooler fixed!</div>
          <div className="text-[10px] text-[#666380]">Central Library · Just now</div>
        </div>
      </div>

      {/* Floating mascot peek badge (light theme!) */}
      <div className="hidden sm:flex items-center gap-2 bg-white text-[#25233B] rounded-2xl border border-[#E2DAFF] shadow-[0_14px_30px_-12px_rgba(117,88,245,0.25)] px-3 py-1.5 absolute -right-6 top-14 animate-float-reverse">
        <BloopMascot mood="waving" size="xs" animate={false} />
        <span className="text-xs font-bold pr-1">Report sent in 25s!</span>
      </div>
    </div>
  )
}
