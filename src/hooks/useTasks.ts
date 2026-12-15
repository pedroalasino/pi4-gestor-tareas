/**
 * All task state for the logged-in user. Components describe WHAT to show;
 * this hook decides HOW data is fetched and changed.
 */
import { useCallback, useEffect, useState } from 'react'
import * as tasksService from '../services/tasksService'
import { nextOrder } from '../features/tasks/taskLogic'
import type { Task, TaskInput, TaskUpdate } from '../types/task'

export function useTasks(userId: string | undefined) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!userId) {
      setTasks([])
      setLoading(false)
      return
    }
    setLoading(true)
    const unsubscribe = tasksService.subscribeToTasks(
      userId,
      (data) => {
        setTasks(data)
        setLoading(false)
        setError(null)
      },
      () => {
        setError('No pudimos cargar tus tareas. Revisá tu conexión.')
        setLoading(false)
      },
    )
    // Cleanup: cancel the Firestore listener on unmount or when the user changes.
    return unsubscribe
  }, [userId])

  /** Runs a write and turns failures into a readable message. */
  const run = useCallback(async (action: () => Promise<void>, failMsg: string) => {
    setError(null)
    try {
      await action()
    } catch {
      setError(failMsg)
      throw new Error(failMsg)
    }
  }, [])

  const createTask = useCallback(
    (input: TaskInput) => {
      if (!userId) return Promise.reject(new Error('No session'))
      return run(() => tasksService.createTask(userId, input, nextOrder(tasks)), 'No pudimos crear la tarea.')
    },
    [userId, tasks, run],
  )

  const updateTask = useCallback(
    (id: string, changes: TaskUpdate) => run(() => tasksService.updateTask(id, changes), 'No pudimos guardar los cambios.'),
    [run],
  )

  const toggleTask = useCallback(
    (task: Task) => updateTask(task.id, { completed: !task.completed }),
    [updateTask],
  )

  const deleteTask = useCallback(
    (id: string) => run(() => tasksService.deleteTask(id), 'No pudimos eliminar la tarea.'),
    [run],
  )

  const reorderTasks = useCallback(
    (orderedIds: string[]) => {
      // Optimistic: show the new order right away, Firestore confirms after.
      setTasks((prev) => prev.map((t) => ({ ...t, order: orderedIds.indexOf(t.id) >= 0 ? orderedIds.indexOf(t.id) : t.order })))
      return run(() => tasksService.reorderTasks(orderedIds), 'No pudimos guardar el nuevo orden.')
    },
    [run],
  )

  return { tasks, loading, error, createTask, updateTask, toggleTask, deleteTask, reorderTasks, clearError: () => setError(null) }
}
