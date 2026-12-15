/** Domain model for a task. Mirrors the shape enforced by firestore.rules. */

export type TaskPriority = 'low' | 'medium' | 'high'

export interface Task {
  id: string
  userId: string
  title: string
  description: string
  completed: boolean
  priority: TaskPriority
  /** ISO date (YYYY-MM-DD) or null when the task has no due date. */
  dueDate: string | null
  /** Position for manual (drag & drop) ordering. Lower comes first. */
  order: number
  /** Milliseconds since epoch. Null only for a few ms while the server timestamp resolves. */
  createdAt: number | null
  updatedAt: number | null
}

/** What the user types in the form. Everything else is set by the app. */
export interface TaskInput {
  title: string
  description: string
  priority: TaskPriority
  dueDate: string | null
}

export type TaskUpdate = Partial<TaskInput> & { completed?: boolean; order?: number }

export type TaskFilter = 'all' | 'pending' | 'completed'

export type TaskSort = 'manual' | 'priority' | 'dueDate'

/** Payload the frontend sends to /api/send-summary. */
export interface TaskSummaryItem {
  title: string
  completed: boolean
  priority: TaskPriority
  dueDate: string | null
}
