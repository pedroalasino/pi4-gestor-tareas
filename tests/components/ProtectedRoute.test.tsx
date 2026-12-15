import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { ProtectedRoute, PublicOnlyRoute } from '../../src/routes/ProtectedRoute'
import { useAuth } from '../../src/hooks/useAuth'

vi.mock('../../src/hooks/useAuth')
const mockedUseAuth = vi.mocked(useAuth)

function setAuth(state: { user: { uid: string; email: string; displayName: null } | null; loading: boolean }) {
  mockedUseAuth.mockReturnValue({ ...state } as unknown as ReturnType<typeof useAuth>)
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<PublicOnlyRoute><p>Pantalla de login</p></PublicOnlyRoute>} />
        <Route path="/tasks" element={<ProtectedRoute><p>Mis tareas privadas</p></ProtectedRoute>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('<ProtectedRoute />', () => {
  it('shows a loader (not a redirect) while the session is being restored', () => {
    setAuth({ user: null, loading: true })
    renderAt('/tasks')
    expect(screen.getByRole('status')).toHaveTextContent('Verificando tu sesión')
    expect(screen.queryByText('Pantalla de login')).not.toBeInTheDocument()
  })

  it('redirects to /login when there is no session (e.g. pasted URL)', () => {
    setAuth({ user: null, loading: false })
    renderAt('/tasks')
    expect(screen.getByText('Pantalla de login')).toBeInTheDocument()
    expect(screen.queryByText('Mis tareas privadas')).not.toBeInTheDocument()
  })

  it('renders the private page for a logged-in user', () => {
    setAuth({ user: { uid: 'u1', email: 'a@b.c', displayName: null }, loading: false })
    renderAt('/tasks')
    expect(screen.getByText('Mis tareas privadas')).toBeInTheDocument()
  })

  it('sends a logged-in user away from /login', () => {
    setAuth({ user: { uid: 'u1', email: 'a@b.c', displayName: null }, loading: false })
    renderAt('/login')
    expect(screen.getByText('Mis tareas privadas')).toBeInTheDocument()
  })
})
