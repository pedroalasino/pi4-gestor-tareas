import { useState, type FormEvent } from 'react'
import { DESCRIPTION_MAX, TITLE_MAX, hasErrors, validateTask, type FieldErrors } from '../utils/validation'
import type { TaskInput, TaskPriority } from '../types/task'

const EMPTY: TaskInput = { title: '', description: '', priority: 'medium', dueDate: null }

interface Props {
  onSubmit: (input: TaskInput) => Promise<void>
  initialValues?: TaskInput
  submitLabel?: string
  onCancel?: () => void
}

export function TodoForm({ onSubmit, initialValues, submitLabel = 'Agregar tarea', onCancel }: Props) {
  const [values, setValues] = useState<TaskInput>(initialValues ?? EMPTY)
  const [errors, setErrors] = useState<FieldErrors<TaskInput>>({})
  const [busy, setBusy] = useState(false)
  const isEdit = Boolean(initialValues)

  const set = <K extends keyof TaskInput>(key: K, value: TaskInput[K]) => setValues((v) => ({ ...v, [key]: value }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const found = validateTask(values)
    setErrors(found)
    if (hasErrors(found)) return
    setBusy(true)
    try {
      await onSubmit(values)
      if (!isEdit) setValues(EMPTY) // clear only after a successful create
    } catch {
      // the hook already shows the error message; keep what the user typed
    } finally {
      setBusy(false)
    }
  }

  const prefix = isEdit ? 'edit' : 'new'

  return (
    <form onSubmit={handleSubmit} noValidate className={`form todo-form${isEdit ? ' todo-form--edit' : ''}`} aria-label={isEdit ? 'Editar tarea' : 'Nueva tarea'}>
      <label className="field">
        <span className="field__label">Título</span>
        <input
          value={values.title}
          maxLength={TITLE_MAX + 20}
          onChange={(e) => set('title', e.target.value)}
          placeholder="Ej: Llamar al proveedor"
          aria-invalid={Boolean(errors.title)}
        />
        {errors.title && <span className="field__error">{errors.title}</span>}
      </label>

      <label className="field">
        <span className="field__label">Descripción</span>
        <textarea
          value={values.description}
          rows={2}
          maxLength={DESCRIPTION_MAX + 50}
          onChange={(e) => set('description', e.target.value)}
          placeholder="Detalles opcionales"
          aria-invalid={Boolean(errors.description)}
        />
        {errors.description && <span className="field__error">{errors.description}</span>}
      </label>

      <div className="form__row">
        <label className="field">
          <span className="field__label">Prioridad</span>
          <select value={values.priority} onChange={(e) => set('priority', e.target.value as TaskPriority)} id={`${prefix}-priority`}>
            <option value="high">Alta</option>
            <option value="medium">Media</option>
            <option value="low">Baja</option>
          </select>
        </label>
        <label className="field">
          <span className="field__label">Vence</span>
          <input type="date" value={values.dueDate ?? ''} onChange={(e) => set('dueDate', e.target.value || null)} />
          {errors.dueDate && <span className="field__error">{errors.dueDate}</span>}
        </label>
      </div>

      <div className="form__actions">
        {onCancel && (
          <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={busy}>
            Cancelar
          </button>
        )}
        <button type="submit" className="btn btn--primary" disabled={busy}>
          {busy ? 'Guardando…' : submitLabel}
        </button>
      </div>
    </form>
  )
}
