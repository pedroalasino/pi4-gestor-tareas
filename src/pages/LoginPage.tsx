import { AuthForm } from '../components/AuthForm'
import { useAuth } from '../hooks/useAuth'

export default function LoginPage() {
  const { login, loginWithGoogle } = useAuth()
  // On success, PublicOnlyRoute sees the new user and sends them to /tasks.
  return (
    <main className="auth-page">
      <AuthForm mode="login" onSubmit={login} onGoogle={loginWithGoogle} />
    </main>
  )
}
