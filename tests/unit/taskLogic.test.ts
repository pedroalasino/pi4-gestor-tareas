import { countTasks, filterTasks, isOverdue, moveId, nextOrder, sortTasks, toSummaryItems } from '../../src/features/tasks/taskLogic'
import { makeTask } from '../mocks/factories'

describe('taskLogic', () => {
  const a = makeTask({ title: 'A', completed: true, priority: 'low', order: 2, dueDate: '2026-12-20' })
  const b = makeTask({ title: 'B', priority: 'high', order: 0, dueDate: null })
  const c = makeTask({ title: 'C', priority: 'medium', order: 1, dueDate: '2026-12-18' })
  const all = [a, b, c]

  it('filters by status', () => {
    expect(filterTasks(all, 'all')).toHaveLength(3)
    expect(filterTasks(all, 'pending').map((t) => t.title)).toEqual(['B', 'C'])
    expect(filterTasks(all, 'completed').map((t) => t.title)).toEqual(['A'])
  })

  it('sorts manually, by priority and by due date (no date goes last)', () => {
    expect(sortTasks(all, 'manual').map((t) => t.title)).toEqual(['B', 'C', 'A'])
    expect(sortTasks(all, 'priority').map((t) => t.title)).toEqual(['B', 'C', 'A'])
    expect(sortTasks(all, 'dueDate').map((t) => t.title)).toEqual(['C', 'A', 'B'])
  })

  it('does not mutate the original array when sorting', () => {
    const copy = [...all]
    sortTasks(all, 'priority')
    expect(all).toEqual(copy)
  })

  it('counts totals', () => {
    expect(countTasks(all)).toEqual({ total: 3, completed: 1, pending: 2 })
    expect(countTasks([])).toEqual({ total: 0, completed: 0, pending: 0 })
  })

  it('places new tasks at the end', () => {
    expect(nextOrder(all)).toBe(3)
    expect(nextOrder([])).toBe(0)
  })

  it('moves an id to a new position', () => {
    expect(moveId(['x', 'y', 'z'], 'z', 'x')).toEqual(['z', 'x', 'y'])
    expect(moveId(['x', 'y', 'z'], 'x', 'z')).toEqual(['y', 'z', 'x'])
    expect(moveId(['x', 'y'], 'x', 'missing')).toEqual(['x', 'y'])
  })

  it('detects overdue tasks only when pending', () => {
    expect(isOverdue({ dueDate: '2026-12-01', completed: false }, '2026-12-15')).toBe(true)
    expect(isOverdue({ dueDate: '2026-12-01', completed: true }, '2026-12-15')).toBe(false)
    expect(isOverdue({ dueDate: '2026-12-15', completed: false }, '2026-12-15')).toBe(false)
    expect(isOverdue({ dueDate: null, completed: false }, '2026-12-15')).toBe(false)
  })

  it('builds summary items without ids or userId', () => {
    const items = toSummaryItems(all)
    expect(items[0]).toEqual({ title: 'B', completed: false, priority: 'high', dueDate: null })
    expect(items[0]).not.toHaveProperty('userId')
  })
})
