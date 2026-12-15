import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Loader } from '../components/Loader'
import { useAuth } from '../hooks/useAuth'

/**
 * Wraps private pages. While Firebase is still restoring the session we show
 * a loader instead of redirecting, so a logged-in user never flashes /login.
 */
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Loader label="Verificando tu sesión…" />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <>{children}</>
}

/** The opposite guard: a logged-in user has nothing to do on /login or /register. */
export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/tasks'

  if (loading) return <Loader label="Verificando tu sesión…" />
  if (user) return <Navigate to={from} replace />
  return <>{children}</>
}
