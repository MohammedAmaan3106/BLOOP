import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react'
import { BloopLogo } from '../components/BloopLogo'
import { BloopMascot } from '../components/BloopMascot'
import { useBloop } from '../hooks/useBloopStore'

export function AdminLoginPage() {
  const { authMode, currentUser, isAuthReady, loginWithRole } = useBloop()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isAuthReady && currentUser) {
    return (
      <Navigate
        to={currentUser.role === 'admin' ? '/admin/dashboard' : '/dashboard'}
        replace
      />
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    const res = await loginWithRole(email, password, 'admin')
    setSubmitting(false)
    if (!res.ok) {
      setError(res.error || 'Unauthorized credentials.')
      return
    }
    navigate('/admin/dashboard', { replace: true })
  }

  const fillDemoAdmin = () => {
    setEmail('admin@bloop-demo.edu')
    setPassword('Admin@12345')
    setError('')
  }

  return (
    <div className="min-h-screen bg-bloop-hero bg-dot-pattern flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-5 animate-pop-in">
        <div className="text-center">
          <Link to="/" className="inline-flex">
            <BloopLogo size="lg" showTagline />
          </Link>
        </div>

        <div className="bg-white rounded-[32px] border border-[#DCE3FB] shadow-[0_24px_56px_-22px_rgba(76,141,255,0.24)] p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF2FF] text-[#1D5ED6] border border-[#CBE0FF] text-[11px] font-bold mb-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin Console
              </span>
              <h1 className="font-display font-extrabold text-2xl text-[#25233B] leading-tight">
                Administrator Sign In
              </h1>
              <p className="text-xs sm:text-sm text-[#666380] mt-1">
                Authorized campus operations staff only.
              </p>
            </div>
            <BloopMascot mood="thinking" size="md" label="BLOOP mascot checking credentials" />
          </div>

          {error && (
            <div className="rounded-2xl bg-[#FFF0F4] border border-[#FFD1E2] px-3.5 py-2.5 flex items-start gap-2 text-xs font-medium text-[#B8336A]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-bold text-[#25233B] mb-1.5">
                Administrator email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8C88A4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@campus.edu"
                  className="w-full rounded-2xl border border-[#DCE3FB] bg-[#F8FAFF] focus:bg-white pl-10 pr-4 py-3 text-sm text-[#25233B] placeholder:text-[#9692AD] outline-none transition-all focus:border-[#4C8DFF] focus:ring-2 focus:ring-[#4C8DFF]/15"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-bold text-[#25233B] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8C88A4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full rounded-2xl border border-[#DCE3FB] bg-[#F8FAFF] focus:bg-white pl-10 pr-10 py-3 text-sm text-[#25233B] placeholder:text-[#9692AD] outline-none transition-all focus:border-[#4C8DFF] focus:ring-2 focus:ring-[#4C8DFF]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="p-1.5 text-[#8C88A4] hover:text-[#25233B] absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-[#4C8DFF] to-[#7558F5] hover:brightness-105 text-white font-display font-bold text-sm shadow-[var(--shadow-glow-blue)] transition-all disabled:opacity-65 active:scale-[0.985] cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  Enter Admin Console
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {authMode === 'local-demo' && (
            <div className="rounded-2xl bg-[#F4F7FF] border border-[#DCE6FF] p-3.5 flex items-center justify-between gap-3">
              <div className="text-[11px] text-[#54506D] min-w-0">
                <p className="font-bold text-[#1D5ED6]">Sample admin login</p>
                <p className="truncate">admin@bloop-demo.edu / Admin@12345</p>
              </div>
              <button
                type="button"
                onClick={fillDemoAdmin}
                className="px-3 py-1.5 rounded-xl bg-white border border-[#C6DCFF] text-[11px] font-bold text-[#1D5ED6] hover:bg-[#EBF2FF] shrink-0 cursor-pointer"
              >
                Auto-fill
              </button>
            </div>
          )}

          <div className="pt-3 border-t border-[#F1EEF9] text-center text-xs text-[#666380]">
            Are you a student?{' '}
            <Link to="/login" className="font-bold text-[#7558F5] hover:underline">
              Go to Student Login →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
