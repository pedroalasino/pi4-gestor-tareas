import { useState, type CSSProperties, type HTMLAttributes } from 'react'
import { PRIORITY_LABEL, isOverdue } from '../features/tasks/taskLogic'
import { formatDate, todayISO } from '../utils/format'
import type { Task, TaskInput } from '../types/task'
import { TodoForm } from './TodoForm'

export interface TodoItemProps {
  task: Task
  onToggle: (task: Task) => Promise<void>
  onUpdate: (id: string, input: TaskInput) => Promise<void>
  onDelete: (id: string) => Promise<void>
  /** Drag & drop wiring, only present when manual ordering is active. */
  drag?: {
    setNodeRef: (el: HTMLElement | null) => void
    style: CSSProperties
    handleProps: HTMLAttributes<HTMLButtonElement>
    isDragging: boolean
  }
}

export function TodoItem({ task, onToggle, onUpdate, onDelete, drag }: TodoItemProps) {
  const [editing, setEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [busy, setBusy] = useState(false)
  const overdue = isOverdue(task, todayISO())

  const guard = async (fn: () => Promise<void>) => {
    setBusy(true)
    try {
      await fn()
    } catch {
      /* message shown by the page */
    } finally {
      setBusy(false)
    }
  }

  const classes = ['todo', task.completed && 'todo--done', drag?.isDragging && 'todo--dragging'].filter(Boolean).join(' ')

  if (editing) {
    return (
      <li className={classes} ref={drag?.setNodeRef} style={drag?.style}>
        <TodoForm
          initialValues={{ title: task.title, description: task.description, priority: task.priority, dueDate: task.dueDate }}
          submitLabel="Guardar"
          onCancel={() => setEditing(false)}
          onSubmit={async (input) => {
            await onUpdate(task.id, input)
            setEditing(false)
          }}
        />
      </li>
    )
  }

  return (
    <li className={classes} ref={drag?.setNodeRef} style={drag?.style} data-testid="todo-item">
      {drag && (
        <button type="button" className="todo__handle" aria-label={`Mover "${task.title}"`} {...drag.handleProps}>
          ⠿
        </button>
      )}
      <input
        type="checkbox"
        className="todo__check"
        checked={task.completed}
        disabled={busy}
        onChange={() => guard(() => onToggle(task))}
        aria-label={task.completed ? `Marcar "${task.title}" como pendiente` : `Marcar "${task.title}" como completada`}
      />
      <div className="todo__body">
        <p className="todo__title">{task.title}</p>
        {task.description && <p className="todo__desc">{task.description}</p>}
        <div className="todo__meta">
          <span className={`badge badge--${task.priority}`}>{PRIORITY_LABEL[task.priority]}</span>
          {task.dueDate && (
            <span className={`todo__due${overdue ? ' todo__due--overdue' : ''}`}>
              {overdue ? 'Venció el ' : 'Vence el '}
              {formatDate(task.dueDate)}
            </span>
          )}
        </div>
      </div>
      <div className="todo__actions">
        {confirmDelete ? (
          <>
            <button type="button" className="btn btn--danger btn--sm" disabled={busy} onClick={() => guard(() => onDelete(task.id))}>
              Sí, eliminar
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setConfirmDelete(false)}>
              No
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing(true)} aria-label={`Editar "${task.title}"`}>
              Editar
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setConfirmDelete(true)} aria-label={`Eliminar "${task.title}"`}>
              Eliminar
            </button>
          </>
        )}
      </div>
    </li>
  )
}
