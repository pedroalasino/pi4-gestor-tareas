/**
 * Holds the session for the whole app. It wraps every page (not only the
 * private ones) because the header, the public pages and the route guards
 * all need to know who is logged in, and there must be a single listener.
 */
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import * as authService from '../../services/authService'
import type { AppUser, AuthContextValue } from '../../types/auth'
import { AuthContext } from './AuthContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = authService.subscribeToAuth((u) => {
      setUser(u)
      setLoading(false)
    })
    return unsubscribe // stop listening when the provider unmounts
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      register: authService.register,
      login: authService.login,
      loginWithGoogle: authService.loginWithGoogle,
      logout: authService.logout,
      getIdToken: authService.getIdToken,
    }),
    [user, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
