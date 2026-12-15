import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TodoForm } from '../../src/components/TodoForm'

describe('<TodoForm />', () => {
  it('submits the typed task and clears the form', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<TodoForm onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText('Título'), 'Comprar yerba')
    await user.type(screen.getByLabelText('Descripción'), 'La de siempre')
    await user.selectOptions(screen.getByLabelText('Prioridad'), 'high')
    await user.click(screen.getByRole('button', { name: 'Agregar tarea' }))

    expect(onSubmit).toHaveBeenCalledWith({ title: 'Comprar yerba', description: 'La de siempre', priority: 'high', dueDate: null })
    expect(screen.getByLabelText('Título')).toHaveValue('')
  })

  it('shows a validation error and does not submit an empty title', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<TodoForm onSubmit={onSubmit} />)

    await user.click(screen.getByRole('button', { name: 'Agregar tarea' }))

    expect(screen.getByText('El título es obligatorio.')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('keeps what the user typed when saving fails', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn().mockRejectedValue(new Error('offline'))
    render(<TodoForm onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText('Título'), 'No perder esto')
    await user.click(screen.getByRole('button', { name: 'Agregar tarea' }))

    expect(screen.getByLabelText('Título')).toHaveValue('No perder esto')
  })

  it('in edit mode starts with the task values and can be cancelled', async () => {
    const user = userEvent.setup()
    const onCancel = vi.fn()
    render(
      <TodoForm
        onSubmit={vi.fn()}
        onCancel={onCancel}
        submitLabel="Guardar"
        initialValues={{ title: 'Vieja', description: 'desc', priority: 'low', dueDate: '2026-12-20' }}
      />,
    )
    expect(screen.getByLabelText('Título')).toHaveValue('Vieja')
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(onCancel).toHaveBeenCalled()
  })
})
