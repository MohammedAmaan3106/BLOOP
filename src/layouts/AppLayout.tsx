import type { ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  ClipboardList,
  Home,
  LayoutDashboard,
  LogOut,
  Plus,
  PlusCircle,
  ShieldCheck,
  UserCircle2,
} from 'lucide-react'
import { BloopLogo } from '../components/BloopLogo'
import { useBloop } from '../hooks/useBloopStore'
import { cn, getInitials } from '../utils/formatters'

interface AppLayoutProps {
  children: ReactNode
  mode?: 'student' | 'admin'
}

export function AppLayout({ children, mode = 'student' }: AppLayoutProps) {
  const { currentUser, profile, counts, logout } = useBloop()
  const location = useLocation()
  const navigate = useNavigate()
  const isAdmin = mode === 'admin'

  const handleLogout = async () => {
    const target = isAdmin ? '/admin/login' : '/login'
    await logout()
    navigate(target, { replace: true })
  }

  const studentNav = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/report', label: 'Report Issue', icon: PlusCircle },
    {
      to: '/track',
      label: 'My Reports',
      icon: ClipboardList,
      badge: counts.pending + counts.inProgress,
    },
    { to: '/profile', label: 'Profile', icon: UserCircle2 },
  ]

  const adminNav = [
    {
      to: '/admin/dashboard',
      label: 'Overview',
      icon: ShieldCheck,
      badge: counts.pending,
    },
  ]

  const navItems = isAdmin ? adminNav : studentNav

  return (
    <div className="min-h-screen flex flex-col lg:flex-row overflow-x-hidden bg-bloop-hero">
      {/* Desktop Light Sidebar (cohesive for both Student & Admin) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[264px] lg:fixed lg:inset-y-0 lg:left-0 z-30 bg-white/95 backdrop-blur-md border-r border-[#EBE7F6] px-4 py-5 shadow-[4px_0_24px_-16px_rgba(85,70,155,0.12)]">
        <div className="px-2 mb-6">
          <Link to="/" className="focus:outline-none inline-block hover:opacity-90 transition-opacity">
            <BloopLogo showTagline />
          </Link>
        </div>

        {/* Workspace badge */}
        <div
          className={cn(
            'mx-1 mb-5 px-3 py-2.5 rounded-2xl border flex items-center gap-2.5',
            isAdmin
              ? 'bg-gradient-to-r from-[#EEF2FF] to-[#F3F0FF] border-[#D8DEFF]'
              : 'bg-gradient-to-r from-[#F4F1FF] to-[#EDF5FF] border-[#E4DFFF]',
          )}
        >
          <span
            className={cn(
              'w-7 h-7 rounded-xl flex items-center justify-center shrink-0',
              isAdmin ? 'bg-[#4C8DFF] text-white' : 'bg-[#7558F5] text-white',
            )}
          >
            {isAdmin ? (
              <ShieldCheck className="w-3.5 h-3.5" />
            ) : (
              <UserCircle2 className="w-3.5 h-3.5" />
            )}
          </span>
          <div className="min-w-0">
            <span className="block text-xs font-extrabold text-[#25233B] leading-tight truncate">
              {isAdmin ? 'Admin Console' : 'Student Hub'}
            </span>
            <span className="block text-[10px] font-medium text-[#666380] truncate">
              {isAdmin ? 'Campus Operations' : 'Report & Track'}
            </span>
          </div>
        </div>

        {/* Primary CTA */}
        {!isAdmin && (
          <Link
            to="/report"
            className="mx-1 mb-5 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bloop-btn-primary font-display font-bold text-sm"
          >
            <Plus className="w-4 h-4 stroke-[2.6]" />
            Report an Issue
          </Link>
        )}

        {/* Navigation Links */}
        <nav
          className="flex-1 space-y-1.5"
          aria-label={isAdmin ? 'Admin navigation' : 'Student navigation'}
        >
          <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-[#908CA8]">
            {isAdmin ? 'Management' : 'Workspace'}
          </p>
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all duration-150',
                    isActive
                      ? isAdmin
                        ? 'bg-[#EBF2FF] text-[#1D5ED6] shadow-[inset_0_0_0_1px_#CFE0FF]'
                        : 'bg-[#EFEAFF] text-[#5234D6] shadow-[inset_0_0_0_1px_#DCD2FF]'
                      : 'text-[#5A5775] hover:bg-[#F5F3FB] hover:text-[#25233B]',
                  )
                }
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={cn(
                      'px-2 py-0.5 rounded-full text-[11px] font-bold',
                      isAdmin
                        ? 'bg-[#4C8DFF] text-white'
                        : 'bg-white text-[#7558F5] shadow-xs border border-[#E6E0FC]',
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </NavLink>
            )
          })}

          <div className="pt-4 mt-4 border-t border-[#F1EEF9]">
            <NavLink
              to="/"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold text-[#5A5775] hover:bg-[#F5F3FB] hover:text-[#25233B] transition-all"
            >
              <Home className="w-4 h-4" />
              Home Page
            </NavLink>
          </div>
        </nav>

        {/* Bottom User Profile & Logout */}
        <div className="mt-4 pt-4 border-t border-[#F1EEF9] space-y-2.5">
          <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#F8F7FC] border border-[#EFEBF8]">
            {profile.customAvatarUrl ? (
              <img
                src={profile.customAvatarUrl}
                alt={profile.name}
                className="w-9 h-9 rounded-xl object-cover shrink-0 border border-white shadow-xs"
              />
            ) : (
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-display font-bold text-xs shrink-0 shadow-xs"
                style={{
                  background: isAdmin
                    ? 'linear-gradient(135deg, #4C8DFF, #7558F5)'
                    : profile.avatarColor,
                }}
              >
                {getInitials(currentUser?.name || profile.name)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-[#25233B] truncate">
                {currentUser?.name || profile.name}
              </div>
              <div className="text-[11px] text-[#666380] truncate">
                {currentUser?.email}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-bold bg-white hover:bg-[#FFF0F5] text-[#5A5775] hover:text-[#C52E64] border border-[#EBE7F6] hover:border-[#FFD1E2] transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Log out
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 lg:pl-[264px] flex flex-col min-w-0">
        {/* Mobile Light Top Header */}
        <header className="lg:hidden sticky top-0 z-30 border-b border-[#EBE7F6] bg-white/92 backdrop-blur-md px-4 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="shrink-0">
            <BloopLogo size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#F8F7FC] hover:bg-[#FFF0F5] text-[#5A5775] hover:text-[#C52E64] border border-[#EBE7F6] transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            Log out
          </button>
        </header>

        {/* Page Content */}
        <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-10 min-w-0">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (consistent light theme!) */}
      {!isAdmin ? (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t px-2 pt-2 pb-safe bg-white/95 border-[#EBE7F6] backdrop-blur-md shadow-[0_-10px_28px_-14px_rgba(85,70,155,0.16)]"
        >
          <div className="grid grid-cols-5 items-center max-w-md mx-auto">
            <MobileNavItem
              to="/dashboard"
              label="Home"
              icon={LayoutDashboard}
              active={location.pathname === '/dashboard'}
            />
            <MobileNavItem
              to="/track"
              label="Reports"
              icon={ClipboardList}
              active={location.pathname === '/track'}
            />
            <div className="flex justify-center">
              <Link
                to="/report"
                className="w-12 h-12 -mt-6 rounded-2xl bloop-btn-primary flex items-center justify-center border-4 border-white"
                aria-label="Report an Issue"
              >
                <Plus className="w-6 h-6 stroke-[2.5]" />
              </Link>
            </div>
            <MobileNavItem
              to="/profile"
              label="Profile"
              icon={UserCircle2}
              active={location.pathname === '/profile'}
            />
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[#7A7694] hover:text-[#C52E64] transition-colors cursor-pointer"
            >
              <LogOut className="w-5 h-5" />
              <span className="text-[10px] font-semibold leading-none">Logout</span>
            </button>
          </div>
        </nav>
      ) : (
        <nav
          aria-label="Admin mobile navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t px-4 pt-2 pb-safe bg-white/95 border-[#EBE7F6] backdrop-blur-md shadow-[0_-10px_28px_-14px_rgba(85,70,155,0.16)]"
        >
          <div className="flex items-center justify-around max-w-sm mx-auto">
            <MobileNavItem
              to="/admin/dashboard"
              label="Overview"
              icon={ShieldCheck}
              active={location.pathname === '/admin/dashboard'}
              accent="blue"
            />
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl text-[#7A7694] hover:text-[#C52E64] transition-colors cursor-pointer"
            >
              <LogOut className="w-5 h-5" />
              <span className="text-[10px] font-semibold leading-none">Logout</span>
            </button>
          </div>
        </nav>
      )}
    </div>
  )
}

function MobileNavItem({
  to,
  label,
  icon: Icon,
  active,
  accent = 'purple',
}: {
  to: string
  label: string
  icon: typeof LayoutDashboard
  active: boolean
  accent?: 'purple' | 'blue'
}) {
  return (
    <Link
      to={to}
      className={cn(
        'flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-colors',
        active
          ? accent === 'blue'
            ? 'text-[#3174E8]'
            : 'text-[#7558F5]'
          : 'text-[#7A7694] hover:text-[#25233B]',
      )}
    >
      <Icon className={cn('w-5 h-5', active && 'stroke-[2.4]')} />
      <span className="text-[10px] font-semibold leading-none">{label}</span>
    </Link>
  )
}
