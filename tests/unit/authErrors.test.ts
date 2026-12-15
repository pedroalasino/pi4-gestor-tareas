import { DEFAULT_AUTH_ERROR, getAuthErrorMessage } from '../../src/features/auth/authErrors'

describe('getAuthErrorMessage', () => {
  it('translates known Firebase codes', () => {
    expect(getAuthErrorMessage({ code: 'auth/email-already-in-use' })).toMatch(/Ya existe una cuenta/)
    expect(getAuthErrorMessage({ code: 'auth/invalid-credential' })).toBe('Email o contraseña incorrectos.')
  })

  it('never shows internal codes for unknown errors', () => {
    expect(getAuthErrorMessage({ code: 'auth/some-new-code' })).toBe(DEFAULT_AUTH_ERROR)
    expect(getAuthErrorMessage(new Error('boom'))).toBe(DEFAULT_AUTH_ERROR)
    expect(getAuthErrorMessage(null)).toBe(DEFAULT_AUTH_ERROR)
  })
})
