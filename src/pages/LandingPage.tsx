import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Bell,
  Camera,
  CheckCircle2,
  Eye,
  LineChart,
  Menu,
  ShieldCheck,
  Smartphone,
  Sparkles,
  ThumbsUp,
  Wrench,
  X,
  Zap,
} from 'lucide-react'
import { HeroCampusGraphic } from '../assets/illustrations'
import { BloopLogo } from '../components/BloopLogo'
import { BloopMascot } from '../components/BloopMascot'

const CURRENT_YEAR = new Date().getFullYear()

const PLATFORM_HIGHLIGHTS = [
  { label: 'Simple steps', value: '3 steps', detail: 'See it, report it, fix it', color: '#7558F5' },
  { label: 'Issue categories', value: '8 types', detail: 'Power, water, Wi-Fi, labs & more', color: '#4C8DFF' },
  { label: 'Photo uploads', value: 'Up to 5 MB', detail: 'JPG, PNG, WebP, or GIF', color: '#38B87E' },
  { label: 'Student privacy', value: 'Private', detail: 'Only you & staff see your reports', color: '#FF78A8' },
]

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'See it',
    desc: 'Spot a wobbling fan, dead Wi-Fi pod, leaking cooler, or broken lab probe anywhere on campus.',
    icon: Eye,
    accentBg: '#EFEAFF',
    accentColor: '#7558F5',
    badge: 'Spot the problem',
  },
  {
    step: '02',
    title: 'Report it',
    desc: 'Pick a category, drop the location, attach a quick photo, and hit submit in under 30 seconds.',
    icon: Camera,
    accentBg: '#EBF2FF',
    accentColor: '#3174E8',
    badge: 'Under 30 seconds',
  },
  {
    step: '03',
    title: 'Fix it',
    desc: 'Track real-time status from Pending to Resolved while campus teams coordinate fixes transparently.',
    icon: CheckCircle2,
    accentBg: '#E9FAF2',
    accentColor: '#1E8A5C',
    badge: 'Clear progress',
  },
]

const FEATURES = [
  {
    title: 'Effortless Photo Reports',
    desc: 'Drag, snap, preview, and categorize issues without clunky college spreadsheets or long emails.',
    icon: Camera,
    bg: '#EFEAFF',
    color: '#7558F5',
  },
  {
    title: 'Transparent Progress Timelines',
    desc: 'Every report gets a ticket code and a clear visual timeline showing who picked it up and when.',
    icon: LineChart,
    bg: '#EBF2FF',
    color: '#4C8DFF',
  },
  {
    title: 'Focused Resolution Flow',
    desc: 'From Pending to In Progress to Resolved, every step includes clear updates from campus staff.',
    icon: ThumbsUp,
    bg: '#FFF0F6',
    color: '#FF78A8',
  },
  {
    title: 'Dedicated Admin Console',
    desc: 'A clean operations workspace for facilities teams to filter, assign, chart, and resolve tickets.',
    icon: ShieldCheck,
    bg: '#FFF8E6',
    color: '#D99400',
  },
  {
    title: 'Campus Pulse Updates',
    desc: 'Stay ahead of scheduled Wi-Fi upgrades, water maintenance, and completed fixes across blocks.',
    icon: Bell,
    bg: '#E9FAF2',
    color: '#259664',
  },
  {
    title: 'Designed for Every Screen',
    desc: 'Feels just as smooth on a phone walking between lectures as it does on a desktop monitor.',
    icon: Smartphone,
    bg: '#F4F0FF',
    color: '#6E45E2',
  },
]

export function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#F7F6FC] text-[#25233B] overflow-x-hidden">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/88 backdrop-blur-md border-b border-[#EBE7F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <BloopLogo showTagline />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-[#5A5775]">
            <a href="#how-it-works" className="hover:text-[#7558F5] transition-colors">
              How it works
            </a>
            <a href="#features" className="hover:text-[#7558F5] transition-colors">
              Features
            </a>
            <a href="#impact" className="hover:text-[#7558F5] transition-colors">
              Campus impact
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <Link
              to="/admin/login"
              className="px-4 py-2 rounded-full text-sm font-semibold text-[#5A5775] hover:bg-[#EBF2FF] hover:text-[#1D5ED6] transition-colors"
            >
              Admin Login
            </Link>
            <Link
              to="/login"
              className="px-4 py-2 rounded-full text-sm font-semibold text-[#5234D6] hover:bg-[#EFEAFF] transition-colors"
            >
              Student Login
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bloop-btn-primary text-sm font-bold"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-xl text-[#25233B] hover:bg-[#EFEAFF] transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile drawer menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#EBE7F6] bg-white px-4 py-4 space-y-2 animate-slide-up">
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-[#25233B] hover:bg-[#F7F6FC]"
            >
              How it works
            </a>
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-[#25233B] hover:bg-[#F7F6FC]"
            >
              Features
            </a>
            <a
              href="#impact"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-[#25233B] hover:bg-[#F7F6FC]"
            >
              Campus impact
            </a>
            <Link
              to="/admin/login"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-[#1D5ED6] hover:bg-[#EBF2FF]"
            >
              Admin Login
            </Link>
            <div className="pt-2 flex flex-col gap-2">
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center px-4 py-3 rounded-2xl bloop-btn-primary font-bold text-sm"
              >
                Create Student Account
              </Link>
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center px-4 py-3 rounded-2xl bg-[#EFEAFF] text-[#5234D6] font-bold text-sm"
              >
                Student Login
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-bloop-hero bg-dot-pattern pt-12 pb-16 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          <div className="lg:col-span-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E5DFFF] shadow-xs mb-6">
              <Sparkles className="w-3.5 h-3.5 text-[#7558F5]" />
              <span className="text-xs font-bold text-[#25233B]">
                See it. Report it. Fix it.
              </span>
            </div>

            <h1 className="font-display font-extrabold text-[40px] sm:text-5xl lg:text-[60px] leading-[1.06] tracking-[-0.035em] text-[#25233B]">
              Your campus{' '}
              <span className="relative inline-block">
                <span className="relative z-10 bg-gradient-to-r from-[#7558F5] to-[#4C8DFF] bg-clip-text text-transparent">
                  deserves better.
                </span>
                <span
                  className="absolute left-0 right-0 bottom-1.5 h-3.5 bg-[#FFD166]/65 rounded-full -z-0"
                  aria-hidden="true"
                />
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-[#5A5775] leading-relaxed max-w-xl mx-auto lg:mx-0">
              BLOOP turns clunky campus complaints into a friendly, transparent fix loop. Spot broken
              fans, Wi-Fi dead zones, or leaky coolers, report them in seconds, and follow every step
              to resolution.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3.5">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bloop-btn-primary font-display font-bold text-sm sm:text-base"
              >
                Get Started Free
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white hover:bg-[#EFEAFF] text-[#25233B] hover:text-[#5234D6] border border-[#E2DCF6] font-display font-bold text-sm sm:text-base shadow-xs transition-all"
              >
                Student Login
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs font-semibold text-[#666380]">
              <span className="inline-flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-[#F5A623]" />
                Report in under 30 seconds
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#38B87E]" />
                Private student tracking
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-[#4C8DFF]" />
                Built for every screen
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroCampusGraphic />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 sm:py-24 bg-white border-y border-[#EBE7F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFEAFF] text-[#5234D6] text-xs font-bold mb-4">
              Simple by design
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-[#25233B]">
              From “ugh, again?” to fixed in three bloop steps.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#666380]">
              No chasing office desks or wondering if anyone saw your email.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.step}
                  className="relative bg-[#FAF9FD] rounded-[28px] p-7 border border-[#EBE7F6] hover:bg-white hover:border-[#D9D0FF] hover:shadow-[var(--shadow-card-hover)] hover:-translate-y-1 transition-all duration-200 flex flex-col"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div
                      className="w-13 h-13 rounded-2xl flex items-center justify-center"
                      style={{ backgroundColor: item.accentBg, color: item.accentColor }}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="font-display font-extrabold text-3xl text-[#E1DCF2]">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-display font-extrabold text-xl text-[#25233B]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#5A5775] mt-2 leading-relaxed flex-1">{item.desc}</p>
                  <div className="mt-5">
                    <span
                      className="inline-flex px-3 py-1 rounded-full text-[11px] font-bold"
                      style={{ backgroundColor: item.accentBg, color: item.accentColor }}
                    >
                      {item.badge}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section id="features" className="py-16 sm:py-24 bg-[#F7F6FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E9FAF2] text-[#1B7B50] text-xs font-bold mb-4">
                Built for real campus life
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-[#25233B]">
                Everything you need to keep campus running smoothly.
              </h2>
            </div>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#7558F5] hover:text-[#5C3EE0] shrink-0"
            >
              Join your campus
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
            {FEATURES.map((feat) => {
              const Icon = feat.icon
              return (
                <div
                  key={feat.title}
                  className="bg-white rounded-[26px] p-6 border border-[#EBE7F6] shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-card-hover)] hover:border-[#D9D0FF] hover:-translate-y-1 transition-all duration-200"
                >
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5"
                    style={{ backgroundColor: feat.bg, color: feat.color }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-[#25233B]">{feat.title}</h3>
                  <p className="text-sm text-[#666380] mt-2 leading-relaxed">{feat.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Soft Light Lavender-Blue Impact Section */}
      <section id="impact" className="py-8 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto relative overflow-hidden rounded-[36px] bg-gradient-to-br from-[#F1EDFF] via-[#EDF4FF] to-[#FFF2F7] border border-[#E2DAFF] px-6 py-12 sm:px-12 sm:py-16 shadow-[var(--shadow-soft)]">
          <div
            className="absolute -top-24 -right-20 w-72 h-72 rounded-full bg-[#7558F5]/12 blur-3xl pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-24 -left-20 w-72 h-72 rounded-full bg-[#4C8DFF]/15 blur-3xl pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-10">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#5234D6] border border-[#DDD4FF] text-xs font-bold mb-3">
                  Built for clarity
                </span>
                <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-[#25233B]">
                  Everything in one smooth loop.
                </h2>
                <p className="text-sm text-[#5A5775] mt-2 max-w-xl">
                  See how fast classrooms, labs, and hostels improve when every issue has a clear
                  owner and timeline.
                </p>
              </div>
              <Link
                to="/admin/login"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-[#EBF2FF] text-[#1D5ED6] border border-[#CFE0FF] font-display font-bold text-sm shadow-xs transition-all shrink-0"
              >
                <Wrench className="w-4 h-4" />
                Staff Sign In
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {PLATFORM_HIGHLIGHTS.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-3xl bg-white/90 backdrop-blur-xs border border-[#E7E1FA] p-6 shadow-xs hover:shadow-[var(--shadow-card-hover)] hover:-translate-y-0.5 transition-all"
                >
                  <div
                    className="w-2.5 h-2.5 rounded-full mb-4"
                    style={{ backgroundColor: stat.color }}
                  />
                  <div className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-[#25233B]">
                    {stat.value}
                  </div>
                  <div className="text-sm font-bold text-[#25233B] mt-2">{stat.label}</div>
                  <div className="text-xs text-[#666380] mt-0.5">{stat.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA with Mascot */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex justify-center mb-5">
            <BloopMascot mood="celebrating" size="xl" label="BLOOP mascot celebrating" />
          </div>
          <h2 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-[#25233B]">
            Ready to make campus life a little smoother?
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#666380] max-w-2xl mx-auto">
            Create your student account in seconds, submit your first report, and follow every
            update right up to resolution.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              to="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bloop-btn-primary font-display font-bold"
            >
              Create Student Account
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-white hover:bg-[#EFEAFF] text-[#25233B] hover:text-[#5234D6] border border-[#E2DCF6] font-display font-bold transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-[#EBE7F6] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5">
            <BloopLogo showTagline />
            <p className="text-sm text-[#666380] mt-4 max-w-sm leading-relaxed">
              A friendly, modern campus problem reporting and tracking platform designed for
              students and campus operations teams.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <p className="font-display font-bold text-xs uppercase tracking-wider text-[#8C88A4]">
              Students
            </p>
            <div className="flex flex-col gap-2 text-sm font-medium text-[#5A5775]">
              <Link to="/register" className="hover:text-[#7558F5]">
                Create Account
              </Link>
              <Link to="/login" className="hover:text-[#7558F5]">
                Student Login
              </Link>
              <Link to="/dashboard" className="hover:text-[#7558F5]">
                Dashboard
              </Link>
              <Link to="/report" className="hover:text-[#7558F5]">
                Report an Issue
              </Link>
            </div>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <p className="font-display font-bold text-xs uppercase tracking-wider text-[#8C88A4]">
              Campus Operations
            </p>
            <div className="flex flex-col gap-2 text-sm font-medium text-[#5A5775]">
              <Link to="/admin/login" className="hover:text-[#4C8DFF]">
                Administrator Login
              </Link>
              <p className="text-xs text-[#7A7694] leading-relaxed pt-1">
                BLOOP helps campuses keep classrooms, labs, water systems, Wi-Fi, and shared spaces
                in great shape—together.
              </p>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-[#F1EEF9] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#817D9A]">
          <span>© {CURRENT_YEAR} BLOOP · See it. Report it. Fix it.</span>
          <span>Made for better campus days</span>
        </div>
      </footer>
    </div>
  )
}
