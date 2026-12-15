import { AuthForm } from '../components/AuthForm'
import { useAuth } from '../hooks/useAuth'

export default function RegisterPage() {
  const { register, loginWithGoogle } = useAuth()
  return (
    <main className="auth-page">
      <AuthForm mode="register" onSubmit={register} onGoogle={loginWithGoogle} />
    </main>
  )
}
