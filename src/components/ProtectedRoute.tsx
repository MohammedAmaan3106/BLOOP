import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { BloopMascot } from './BloopMascot'
import { useBloop } from '../hooks/useBloopStore'
import type { UserRole } from '../utils/types'

interface ProtectedRouteProps {
  requiredRole: UserRole
  children: ReactNode
}

export function ProtectedRoute({ requiredRole, children }: ProtectedRouteProps) {
  const { currentUser, isAuthReady } = useBloop()
  const location = useLocation()

  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bloop-hero text-[#25233B] p-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <BloopMascot mood="encouraging" size="lg" label="Loading BLOOP" />
          <p className="font-display font-bold text-base text-[#25233B]">
            Getting things ready…
          </p>
          <p className="text-xs text-[#666380]">Just a quick bloop!</p>
        </div>
      </div>
    )
  }

  if (!currentUser) {
    return (
      <Navigate
        to={requiredRole === 'admin' ? '/admin/login' : '/login'}
        state={{ from: location.pathname }}
        replace
      />
    )
  }

  if (currentUser.role !== requiredRole) {
    return (
      <Navigate
        to={currentUser.role === 'admin' ? '/admin/dashboard' : '/dashboard'}
        replace
      />
    )
  }

  return <>{children}</>
}
