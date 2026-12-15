import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'

export function Header() {
  const { user, logout } = useAuth()
  const [leaving, setLeaving] = useState(false)

  const handleLogout = async () => {
    setLeaving(true)
    try {
      await logout() // ProtectedRoute sees user=null and redirects to /login
    } finally {
      setLeaving(false)
    }
  }

  return (
    <header className="header">
      <div className="header__brand">
        <span className="header__logo" aria-hidden="true">✓</span>
        <span>MateCode Tareas</span>
      </div>
      {user && (
        <div className="header__user">
          <span className="header__email" title={user.email ?? ''}>{user.displayName ?? user.email}</span>
          <button type="button" className="btn btn--ghost btn--sm" onClick={handleLogout} disabled={leaving}>
            {leaving ? 'Saliendo…' : 'Cerrar sesión'}
          </button>
        </div>
      )}
    </header>
  )
}
