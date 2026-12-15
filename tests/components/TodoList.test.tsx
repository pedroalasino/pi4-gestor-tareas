import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TodoList } from '../../src/components/TodoList'
import { makeTask } from '../mocks/factories'

const handlers = () => ({
  onToggle: vi.fn().mockResolvedValue(undefined),
  onUpdate: vi.fn().mockResolvedValue(undefined),
  onDelete: vi.fn().mockResolvedValue(undefined),
})

describe('<TodoList />', () => {
  it('renders each task with its priority and due date', () => {
    const tasks = [makeTask({ title: 'Pagar luz', priority: 'high', dueDate: '2099-01-10' }), makeTask({ title: 'Leer mails' })]
    render(<TodoList tasks={tasks} {...handlers()} />)

    const items = screen.getAllByTestId('todo-item')
    expect(items).toHaveLength(2)
    expect(within(items[0]).getByText('Pagar luz')).toBeInTheDocument()
    expect(within(items[0]).getByText('Alta')).toBeInTheDocument()
    expect(within(items[0]).getByText(/Vence el 10\/01\/2099/)).toBeInTheDocument()
  })

  it('shows the empty message when there are no tasks', () => {
    render(<TodoList tasks={[]} emptyMessage="Nada por acá" {...handlers()} />)
    expect(screen.getByText('Nada por acá')).toBeInTheDocument()
  })

  it('marks a task as completed', async () => {
    const user = userEvent.setup()
    const h = handlers()
    const task = makeTask({ title: 'Pagar luz' })
    render(<TodoList tasks={[task]} {...h} />)

    await user.click(screen.getByRole('checkbox', { name: /Marcar "Pagar luz" como completada/ }))
    expect(h.onToggle).toHaveBeenCalledWith(task)
  })

  it('asks for confirmation before deleting', async () => {
    const user = userEvent.setup()
    const h = handlers()
    const task = makeTask({ title: 'Borrame' })
    render(<TodoList tasks={[task]} {...h} />)

    await user.click(screen.getByRole('button', { name: 'Eliminar "Borrame"' }))
    expect(h.onDelete).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Sí, eliminar' }))
    expect(h.onDelete).toHaveBeenCalledWith(task.id)
  })

  it('edits a task inline', async () => {
    const user = userEvent.setup()
    const h = handlers()
    const task = makeTask({ title: 'Viejo título' })
    render(<TodoList tasks={[task]} {...h} />)

    await user.click(screen.getByRole('button', { name: 'Editar "Viejo título"' }))
    const title = screen.getByLabelText('Título')
    await user.clear(title)
    await user.type(title, 'Nuevo título')
    await user.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(h.onUpdate).toHaveBeenCalledWith(task.id, expect.objectContaining({ title: 'Nuevo título' }))
  })

  it('shows drag handles only when sortable', () => {
    const tasks = [makeTask({ title: 'Uno' }), makeTask({ title: 'Dos' })]
    const { rerender } = render(<TodoList tasks={tasks} {...handlers()} />)
    expect(screen.queryByRole('button', { name: /Mover/ })).not.toBeInTheDocument()
    rerender(<TodoList tasks={tasks} sortable onReorder={vi.fn()} {...handlers()} />)
    expect(screen.getAllByRole('button', { name: /Mover/ })).toHaveLength(2)
  })
})
