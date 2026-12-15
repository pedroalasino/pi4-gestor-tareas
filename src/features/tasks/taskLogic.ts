/** Pure task logic: no React, no Firebase. Easy to read and to unit test. */
import type { Task, TaskFilter, TaskPriority, TaskSort, TaskSummaryItem } from '../../types/task'

export const PRIORITY_WEIGHT: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 }
export const PRIORITY_LABEL: Record<TaskPriority, string> = { high: 'Alta', medium: 'Media', low: 'Baja' }

export function filterTasks(tasks: Task[], filter: TaskFilter): Task[] {
  if (filter === 'pending') return tasks.filter((t) => !t.completed)
  if (filter === 'completed') return tasks.filter((t) => t.completed)
  return tasks
}

const byOrder = (a: Task, b: Task) => a.order - b.order || (a.createdAt ?? 0) - (b.createdAt ?? 0)

export function sortTasks(tasks: Task[], sort: TaskSort): Task[] {
  const list = [...tasks]
  if (sort === 'priority') {
    return list.sort((a, b) => PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority] || byOrder(a, b))
  }
  if (sort === 'dueDate') {
    // Tasks with a due date first (soonest first), then the ones without one.
    return list.sort((a, b) => {
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate) || byOrder(a, b)
      if (a.dueDate) return -1
      if (b.dueDate) return 1
      return byOrder(a, b)
    })
  }
  return list.sort(byOrder)
}

export function countTasks(tasks: Task[]) {
  const completed = tasks.filter((t) => t.completed).length
  return { total: tasks.length, completed, pending: tasks.length - completed }
}

/** New tasks go to the end of the manual order. */
export function nextOrder(tasks: Task[]): number {
  return tasks.length ? Math.max(...tasks.map((t) => t.order)) + 1 : 0
}

/** Move one id from its position to another's, returning the new id order. */
export function moveId(ids: string[], activeId: string, overId: string): string[] {
  const from = ids.indexOf(activeId)
  const to = ids.indexOf(overId)
  if (from < 0 || to < 0 || from === to) return ids
  const next = [...ids]
  const [moved] = next.splice(from, 1)
  next.splice(to, 0, moved)
  return next
}

/** Overdue = has a due date before today and is not completed. `today` is YYYY-MM-DD. */
export function isOverdue(task: Pick<Task, 'dueDate' | 'completed'>, today: string): boolean {
  return Boolean(task.dueDate && !task.completed && task.dueDate < today)
}

/** Only what the email needs: no ids, no userId, no timestamps. */
export function toSummaryItems(tasks: Task[]): TaskSummaryItem[] {
  return sortTasks(tasks, 'manual').map(({ title, completed, priority, dueDate }) => ({
    title,
    completed,
    priority,
    dueDate,
  }))
}
