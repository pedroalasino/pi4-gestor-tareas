import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { getAuthErrorMessage } from '../features/auth/authErrors'
import { hasErrors, validateCredentials } from '../utils/validation'
import type { Credentials } from '../types/auth'
import { ErrorMessage } from './ErrorMessage'

interface Props {
  mode: 'login' | 'register'
  onSubmit: (c: Credentials) => Promise<void>
  onGoogle: () => Promise<void>
}

export function AuthForm({ mode, onSubmit, onGoogle }: Props) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | undefined>>({})
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const isRegister = mode === 'register'

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    const errors = validateCredentials(email, password, mode, confirm)
    setFieldErrors(errors)
    if (hasErrors(errors)) return
    setBusy(true)
    try {
      await onSubmit({ email, password })
    } catch (err) {
      setError(getAuthErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const handleGoogle = async () => {
    setError(null)
    setBusy(true)
    try {
      await onGoogle()
    } catch (err) {
      setError(getAuthErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-card">
      <h1 className="auth-card__title">{isRegister ? 'Creá tu cuenta' : 'Iniciá sesión'}</h1>
      <p className="auth-card__subtitle">
        {isRegister ? 'Organizá tus tareas del día desde cualquier dispositivo.' : 'Tus tareas te esperan donde las dejaste.'}
      </p>

      <ErrorMessage message={error} />

      <form onSubmit={handleSubmit} noValidate className="form">
        <label className="field">
          <span className="field__label">Email</span>
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
          />
          {fieldErrors.email && <span className="field__error">{fieldErrors.email}</span>}
        </label>

        <label className="field">
          <span className="field__label">Contraseña</span>
          <input
            type="password"
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={Boolean(fieldErrors.password)}
          />
          {fieldErrors.password && <span className="field__error">{fieldErrors.password}</span>}
        </label>

        {isRegister && (
          <label className="field">
            <span className="field__label">Repetí la contraseña</span>
            <input
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              aria-invalid={Boolean(fieldErrors.confirm)}
            />
            {fieldErrors.confirm && <span className="field__error">{fieldErrors.confirm}</span>}
          </label>
        )}

        <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
          {busy ? 'Un momento…' : isRegister ? 'Crear cuenta' : 'Entrar'}
        </button>
      </form>

      <div className="divider"><span>o</span></div>

      <button type="button" className="btn btn--outline btn--block" onClick={handleGoogle} disabled={busy}>
        Continuar con Google
      </button>

      <p className="auth-card__switch">
        {isRegister ? (
          <>¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link></>
        ) : (
          <>¿No tenés cuenta? <Link to="/register">Registrate</Link></>
        )}
      </p>
    </div>
  )
}
