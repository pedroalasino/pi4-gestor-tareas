import type { TaskInput } from '../types/task'

export const TITLE_MAX = 100
export const DESCRIPTION_MAX = 1000
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type FieldErrors<T> = Partial<Record<keyof T, string>>

export function validateCredentials(email: string, password: string, mode: 'login' | 'register', confirm?: string) {
  const errors: FieldErrors<{ email: string; password: string; confirm: string }> = {}
  if (!email.trim()) errors.email = 'Ingresá tu email.'
  else if (!EMAIL_RE.test(email.trim())) errors.email = 'El email no tiene un formato válido.'
  if (!password) errors.password = 'Ingresá tu contraseña.'
  else if (mode === 'register' && password.length < 6) errors.password = 'Mínimo 6 caracteres.'
  if (mode === 'register' && password && confirm !== password) errors.confirm = 'Las contraseñas no coinciden.'
  return errors
}

export function validateTask(input: TaskInput): FieldErrors<TaskInput> {
  const errors: FieldErrors<TaskInput> = {}
  const title = input.title.trim()
  if (!title) errors.title = 'El título es obligatorio.'
  else if (title.length > TITLE_MAX) errors.title = `Máximo ${TITLE_MAX} caracteres.`
  if (input.description.trim().length > DESCRIPTION_MAX) errors.description = `Máximo ${DESCRIPTION_MAX} caracteres.`
  if (input.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(input.dueDate)) errors.dueDate = 'Fecha inválida.'
  return errors
}

export const hasErrors = (errors: object) => Object.keys(errors).length > 0
