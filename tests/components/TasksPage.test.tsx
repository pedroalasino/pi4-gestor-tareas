import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TasksPage from '../../src/pages/TasksPage'
import { useAuth } from '../../src/hooks/useAuth'
import { useTasks } from '../../src/hooks/useTasks'
import { sendTasksSummary } from '../../src/services/emailService'
import { makeTask } from '../mocks/factories'

vi.mock('../../src/hooks/useAuth')
vi.mock('../../src/hooks/useTasks')
vi.mock('../../src/services/emailService')

const tasks = [
  makeTask({ title: 'Pendiente A', completed: false }),
  makeTask({ title: 'Hecha B', completed: true }),
]

beforeEach(() => {
  vi.mocked(useAuth).mockReturnValue({
    user: { uid: 'u1', email: 'ana@mail.com', displayName: null },
    loading: false,
    getIdToken: vi.fn().mockResolvedValue('token-1'),
    logout: vi.fn(),
  } as unknown as ReturnType<typeof useAuth>)
  vi.mocked(useTasks).mockReturnValue({
    tasks,
    loading: false,
    error: null,
    createTask: vi.fn(),
    updateTask: vi.fn(),
    toggleTask: vi.fn(),
    deleteTask: vi.fn(),
    reorderTasks: vi.fn(),
    clearError: vi.fn(),
  })
})

describe('<TasksPage />', () => {
  it('filters between all, pending and completed', async () => {
    const user = userEvent.setup()
    render(<TasksPage />)
    expect(screen.getAllByTestId('todo-item')).toHaveLength(2)

    await user.click(screen.getByRole('button', { name: /Pendientes/ }))
    expect(screen.getByText('Pendiente A')).toBeInTheDocument()
    expect(screen.queryByText('Hecha B')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Completadas/ }))
    expect(screen.getByText('Hecha B')).toBeInTheDocument()
    expect(screen.queryByText('Pendiente A')).not.toBeInTheDocument()
  })

  it('sends the summary email and shows the result', async () => {
    const user = userEvent.setup()
    vi.mocked(sendTasksSummary).mockResolvedValue({ ok: true, sentTo: 'ana@mail.com' })
    render(<TasksPage />)

    await user.click(screen.getByRole('button', { name: /Enviarme el resumen/ }))

    expect(sendTasksSummary).toHaveBeenCalledWith('token-1', expect.arrayContaining([expect.objectContaining({ title: 'Pendiente A' })]))
    expect(await screen.findByText(/te mandamos el resumen a ana@mail.com/)).toBeInTheDocument()
  })

  it('shows the error when the email fails', async () => {
    const user = userEvent.setup()
    vi.mocked(sendTasksSummary).mockRejectedValue(new Error('No pudimos enviar el email.'))
    render(<TasksPage />)
    await user.click(screen.getByRole('button', { name: /Enviarme el resumen/ }))
    expect(await screen.findByText('No pudimos enviar el email.')).toBeInTheDocument()
  })

  it('shows a loader while tasks load', () => {
    vi.mocked(useTasks).mockReturnValue({ ...vi.mocked(useTasks)(undefined), tasks: [], loading: true })
    render(<TasksPage />)
    expect(screen.getByText('Cargando tus tareas…')).toBeInTheDocument()
  })
})
