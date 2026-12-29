import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, Loader2, Lock, Mail, User } from 'lucide-react'
import { BloopLogo } from '../components/BloopLogo'
import { BloopMascot } from '../components/BloopMascot'
import { useBloop } from '../hooks/useBloopStore'
import { ACADEMIC_YEARS, DEPARTMENTS } from '../utils/constants'

export function StudentRegisterPage() {
  const { currentUser, isAuthReady, registerStudent } = useBloop()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [studentId, setStudentId] = useState('')
  const [department, setDepartment] = useState(DEPARTMENTS[0])
  const [academicYear, setAcademicYear] = useState(ACADEMIC_YEARS[0])
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isAuthReady && currentUser) {
    return <Navigate to={currentUser.role === 'admin' ? '/admin/dashboard' : '/dashboard'} replace />
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setSubmitting(true)
    const res = await registerStudent({
      name,
      email,
      password,
      department,
      academicYear,
      studentId,
    })
    setSubmitting(false)
    if (!res.ok) {
      setError(res.error || 'Could not create account.')
      return
    }
    if (res.user) {
      navigate('/dashboard', { replace: true })
    } else {
      navigate('/login', { replace: true })
    }
  }

  return (
    <div className="min-h-screen bg-bloop-hero bg-dot-pattern flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-lg space-y-5 animate-pop-in">
        <div className="text-center">
          <Link to="/" className="inline-flex">
            <BloopLogo size="lg" showTagline />
          </Link>
        </div>

        <div className="bg-white rounded-[32px] border border-[#EBE7F6] shadow-[0_24px_56px_-22px_rgba(117,88,245,0.22)] p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="inline-flex px-3 py-1 rounded-full bg-[#E9FAF2] text-[#1B7B50] text-[11px] font-bold mb-2">
                Join BLOOP
              </span>
              <h1 className="font-display font-extrabold text-2xl text-[#25233B] leading-tight">
                Create your account
              </h1>
              <p className="text-xs sm:text-sm text-[#666380] mt-1">
                Start helping your campus run smoother in under a minute.
              </p>
            </div>
            <BloopMascot mood="encouraging" size="md" label="BLOOP mascot cheering you on" />
          </div>

          {error && (
            <div className="rounded-2xl bg-[#FFF0F4] border border-[#FFD1E2] px-3.5 py-2.5 flex items-start gap-2 text-xs font-medium text-[#B8336A]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="reg-name" className="block text-xs font-bold text-[#25233B] mb-1.5">
                  Full name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#8C88A4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full rounded-2xl border border-[#E5E1F3] bg-[#FAF9FD] focus:bg-white pl-10 pr-3.5 py-2.5 text-sm text-[#25233B] outline-none transition-all focus:border-[#7558F5] focus:ring-2 focus:ring-[#7558F5]/15"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-id" className="block text-xs font-bold text-[#25233B] mb-1.5">
                  Student ID <span className="text-[#8C88A4] font-normal">(optional)</span>
                </label>
                <input
                  id="reg-id"
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="CS2026-0142"
                  className="w-full rounded-2xl border border-[#E5E1F3] bg-[#FAF9FD] focus:bg-white px-3.5 py-2.5 text-sm text-[#25233B] outline-none transition-all focus:border-[#7558F5] focus:ring-2 focus:ring-[#7558F5]/15"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-bold text-[#25233B] mb-1.5">
                Campus email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8C88A4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@campus.edu"
                  className="w-full rounded-2xl border border-[#E5E1F3] bg-[#FAF9FD] focus:bg-white pl-10 pr-4 py-2.5 text-sm text-[#25233B] outline-none transition-all focus:border-[#7558F5] focus:ring-2 focus:ring-[#7558F5]/15"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="reg-dept" className="block text-xs font-bold text-[#25233B] mb-1.5">
                  Department
                </label>
                <select
                  id="reg-dept"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full rounded-2xl border border-[#E5E1F3] bg-[#FAF9FD] focus:bg-white px-3 py-2.5 text-sm text-[#25233B] outline-none focus:border-[#7558F5]"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="reg-year" className="block text-xs font-bold text-[#25233B] mb-1.5">
                  Academic year
                </label>
                <select
                  id="reg-year"
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className="w-full rounded-2xl border border-[#E5E1F3] bg-[#FAF9FD] focus:bg-white px-3 py-2.5 text-sm text-[#25233B] outline-none focus:border-[#7558F5]"
                >
                  {ACADEMIC_YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="reg-pass" className="block text-xs font-bold text-[#25233B] mb-1.5">
                  Password (min 8 chars)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8C88A4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-pass"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-2xl border border-[#E5E1F3] bg-[#FAF9FD] focus:bg-white pl-10 pr-3.5 py-2.5 text-sm text-[#25233B] outline-none transition-all focus:border-[#7558F5] focus:ring-2 focus:ring-[#7558F5]/15"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="reg-confirm" className="block text-xs font-bold text-[#25233B] mb-1.5">
                  Confirm password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8C88A4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-confirm"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-2xl border border-[#E5E1F3] bg-[#FAF9FD] focus:bg-white pl-10 pr-3.5 py-2.5 text-sm text-[#25233B] outline-none transition-all focus:border-[#7558F5] focus:ring-2 focus:ring-[#7558F5]/15"
                  />
                </div>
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
                  Creating account…
                </>
              ) : (
                <>
                  Create Student Account
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="pt-3 border-t border-[#F1EEF9] text-center text-xs text-[#666380]">
            Already have a student account?{' '}
            <Link to="/login" className="font-bold text-[#7558F5] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
