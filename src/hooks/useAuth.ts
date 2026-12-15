import { useContext } from 'react'
import { AuthContext } from '../features/auth/AuthContext'
import type { AuthContextValue } from '../types/auth'

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
