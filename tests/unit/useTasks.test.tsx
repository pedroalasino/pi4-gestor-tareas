import { act, renderHook, waitFor } from '@testing-library/react'
import { useTasks } from '../../src/hooks/useTasks'
import * as tasksService from '../../src/services/tasksService'
import { makeTask } from '../mocks/factories'

// Mock the service layer: no real Firestore calls in unit tests.
vi.mock('../../src/services/tasksService', () => ({
  subscribeToTasks: vi.fn(),
  createTask: vi.fn(),
  updateTask: vi.fn(),
  deleteTask: vi.fn(),
  reorderTasks: vi.fn(),
}))
const svc = vi.mocked(tasksService)

describe('useTasks', () => {
  it('subscribes for the user and unsubscribes on unmount (no memory leak)', async () => {
    const unsubscribe = vi.fn()
    svc.subscribeToTasks.mockImplementation((_uid, onData) => {
      onData([makeTask({ title: 'Hola' })])
      return unsubscribe
    })
    const { result, unmount } = renderHook(() => useTasks('user-1'))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(svc.subscribeToTasks).toHaveBeenCalledWith('user-1', expect.any(Function), expect.any(Function))
    expect(result.current.tasks[0].title).toBe('Hola')

    unmount()
    expect(unsubscribe).toHaveBeenCalledTimes(1)
  })

  it('shows a readable error when Firestore fails', async () => {
    svc.subscribeToTasks.mockImplementation((_uid, _onData, onError) => {
      onError(new Error('permission-denied'))
      return vi.fn()
    })
    const { result } = renderHook(() => useTasks('user-1'))
    await waitFor(() => expect(result.current.error).toMatch(/No pudimos cargar/))
  })

  it('creates new tasks at the end of the list', async () => {
    svc.subscribeToTasks.mockImplementation((_uid, onData) => {
      onData([makeTask({ order: 0 }), makeTask({ order: 4 })])
      return vi.fn()
    })
    svc.createTask.mockResolvedValue()
    const { result } = renderHook(() => useTasks('user-1'))
    await waitFor(() => expect(result.current.loading).toBe(false))

    const input = { title: 'Nueva', description: '', priority: 'low' as const, dueDate: null }
    await act(() => result.current.createTask(input))
    expect(svc.createTask).toHaveBeenCalledWith('user-1', input, 5)
  })

  it('turns a failed write into an error message', async () => {
    svc.subscribeToTasks.mockImplementation((_uid, onData) => {
      onData([])
      return vi.fn()
    })
    svc.deleteTask.mockRejectedValue(new Error('offline'))
    const { result } = renderHook(() => useTasks('user-1'))
    await act(async () => {
      await expect(result.current.deleteTask('x')).rejects.toThrow()
    })
    expect(result.current.error).toBe('No pudimos eliminar la tarea.')
  })

  it('does not subscribe without a user', () => {
    renderHook(() => useTasks(undefined))
    expect(svc.subscribeToTasks).not.toHaveBeenCalled()
  })
})
