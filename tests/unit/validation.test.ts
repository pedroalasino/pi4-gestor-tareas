import { hasErrors, validateCredentials, validateTask } from '../../src/utils/validation'

describe('validateCredentials', () => {
  it('requires a valid email and password', () => {
    expect(validateCredentials('', '', 'login')).toEqual({ email: 'Ingresá tu email.', password: 'Ingresá tu contraseña.' })
    expect(validateCredentials('no-es-email', 'x', 'login').email).toMatch(/formato/)
    expect(hasErrors(validateCredentials('ana@mail.com', 'secret', 'login'))).toBe(false)
  })

  it('on register checks length and confirmation', () => {
    expect(validateCredentials('ana@mail.com', '123', 'register', '123').password).toMatch(/6/)
    expect(validateCredentials('ana@mail.com', '123456', 'register', '654321').confirm).toMatch(/no coinciden/)
    expect(hasErrors(validateCredentials('ana@mail.com', '123456', 'register', '123456'))).toBe(false)
  })
})

describe('validateTask', () => {
  const base = { title: 'Comprar yerba', description: '', priority: 'medium' as const, dueDate: null }

  it('accepts a valid task', () => {
    expect(validateTask(base)).toEqual({})
  })

  it('rejects an empty or whitespace-only title', () => {
    expect(validateTask({ ...base, title: '   ' }).title).toBe('El título es obligatorio.')
  })

  it('rejects titles over 100 characters and malformed dates', () => {
    expect(validateTask({ ...base, title: 'x'.repeat(101) }).title).toMatch(/100/)
    expect(validateTask({ ...base, dueDate: '15/12/2026' }).dueDate).toBe('Fecha inválida.')
  })
})
