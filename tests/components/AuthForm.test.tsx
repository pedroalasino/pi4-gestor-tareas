import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { AuthForm } from '../../src/components/AuthForm'

const renderForm = (props: Partial<Parameters<typeof AuthForm>[0]> = {}) =>
  render(
    <MemoryRouter>
      <AuthForm mode="login" onSubmit={vi.fn().mockResolvedValue(undefined)} onGoogle={vi.fn()} {...props} />
    </MemoryRouter>,
  )

describe('<AuthForm />', () => {
  it('validates before calling Firebase', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    renderForm({ onSubmit })
    await user.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(screen.getByText('Ingresá tu email.')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('sends the credentials', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    renderForm({ onSubmit })
    await user.type(screen.getByLabelText('Email'), 'ana@mail.com')
    await user.type(screen.getByLabelText('Contraseña'), 'secreto1')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(onSubmit).toHaveBeenCalledWith({ email: 'ana@mail.com', password: 'secreto1' })
  })

  it('shows a readable message instead of the Firebase error code', async () => {
    const user = userEvent.setup()
    renderForm({ onSubmit: vi.fn().mockRejectedValue({ code: 'auth/invalid-credential' }) })
    await user.type(screen.getByLabelText('Email'), 'ana@mail.com')
    await user.type(screen.getByLabelText('Contraseña'), 'mala')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Email o contraseña incorrectos.')
    expect(screen.queryByText(/auth\//)).not.toBeInTheDocument()
  })

  it('register mode asks to repeat the password', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    renderForm({ mode: 'register', onSubmit })
    await user.type(screen.getByLabelText('Email'), 'ana@mail.com')
    await user.type(screen.getByLabelText('Contraseña'), 'secreto1')
    await user.type(screen.getByLabelText('Repetí la contraseña'), 'otra-cosa')
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }))
    expect(screen.getByText('Las contraseñas no coinciden.')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
