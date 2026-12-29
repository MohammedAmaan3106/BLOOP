import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react'
import { BloopLogo } from '../components/BloopLogo'
import { BloopMascot } from '../components/BloopMascot'
import { useBloop } from '../hooks/useBloopStore'

export function StudentLoginPage() {
  const { authMode, currentUser, isAuthReady, loginWithRole } = useBloop()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isAuthReady && currentUser) {
    return <Navigate to={currentUser.role === 'admin' ? '/admin/dashboard' : '/dashboard'} replace />
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    const res = await loginWithRole(email, password, 'student')
    setSubmitting(false)
    if (!res.ok) {
      setError(res.error || 'Could not sign in.')
      return
    }
    navigate('/dashboard', { replace: true })
  }

  const fillDemoStudent = () => {
    setEmail('maya.patel@campus-demo.edu')
    setPassword('Student@12345')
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

        <div className="bg-white rounded-[32px] border border-[#EBE7F6] shadow-[0_24px_56px_-22px_rgba(117,88,245,0.22)] p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="inline-flex px-3 py-1 rounded-full bg-[#EFEAFF] text-[#5234D6] text-[11px] font-bold mb-2">
                Student Login
              </span>
              <h1 className="font-display font-extrabold text-2xl text-[#25233B] leading-tight">
                Welcome back!
              </h1>
              <p className="text-xs sm:text-sm text-[#666380] mt-1">
                Sign in to report issues and track fixes.
              </p>
            </div>
            <BloopMascot mood="waving" size="md" label="BLOOP mascot waving hello" />
          </div>

          {error && (
            <div className="rounded-2xl bg-[#FFF0F4] border border-[#FFD1E2] px-3.5 py-2.5 flex items-start gap-2 text-xs font-medium text-[#B8336A]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="student-email" className="block text-xs font-bold text-[#25233B] mb-1.5">
                Campus email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8C88A4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="student-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@campus.edu"
                  className="w-full rounded-2xl border border-[#E5E1F3] bg-[#FAF9FD] focus:bg-white pl-10 pr-4 py-3 text-sm text-[#25233B] placeholder:text-[#9692AD] outline-none transition-all focus:border-[#7558F5] focus:ring-2 focus:ring-[#7558F5]/15"
                />
              </div>
            </div>

            <div>
              <label htmlFor="student-password" className="block text-xs font-bold text-[#25233B] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8C88A4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="student-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-2xl border border-[#E5E1F3] bg-[#FAF9FD] focus:bg-white pl-10 pr-10 py-3 text-sm text-[#25233B] placeholder:text-[#9692AD] outline-none transition-all focus:border-[#7558F5] focus:ring-2 focus:ring-[#7558F5]/15"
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
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl bloop-btn-primary font-display font-bold text-sm disabled:opacity-65 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign in as Student
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {authMode === 'local-demo' && (
            <div className="rounded-2xl bg-[#F8F7FC] border border-[#EBE7F6] p-3.5 flex items-center justify-between gap-3">
              <div className="text-[11px] text-[#54506D] min-w-0">
                <p className="font-bold text-[#25233B]">Sample student login</p>
                <p className="truncate">maya.patel@campus-demo.edu / Student@12345</p>
              </div>
              <button
                type="button"
                onClick={fillDemoStudent}
                className="px-3 py-1.5 rounded-xl bg-white border border-[#D7CCFF] text-[11px] font-bold text-[#5234D6] hover:bg-[#EFEAFF] shrink-0 cursor-pointer"
              >
                Auto-fill
              </button>
            </div>
          )}

          <div className="pt-3 border-t border-[#F1EEF9] text-center space-y-2 text-xs text-[#666380]">
            <p>
              New to BLOOP?{' '}
              <Link to="/register" className="font-bold text-[#7558F5] hover:underline">
                Create a student account
              </Link>
            </p>
            <p>
              Campus staff?{' '}
              <Link to="/admin/login" className="font-semibold text-[#25233B] hover:text-[#4C8DFF] transition-colors">
                Go to Admin Login →
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
