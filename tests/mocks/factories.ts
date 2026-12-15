import type { Task } from '../../src/types/task'

let n = 0
export function makeTask(overrides: Partial<Task> = {}): Task {
  n += 1
  return {
    id: `t${n}`,
    userId: 'user-1',
    title: `Tarea ${n}`,
    description: '',
    completed: false,
    priority: 'medium',
    dueDate: null,
    order: n,
    createdAt: n,
    updatedAt: n,
    ...overrides,
  }
}
