/**
 * Firestore access for tasks. Every query filters by userId, which is also
 * what firestore.rules require, so a user can only ever touch their own tasks.
 */
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore'
import { db } from './firestore'
import type { Task, TaskInput, TaskUpdate } from '../types/task'

// Created on demand (not at import time) so importing this module has no side effects.
const tasksCol = () => collection(db, 'tasks')

const millis = (v: unknown): number | null => (v instanceof Timestamp ? v.toMillis() : null)

export function fromDoc(snap: QueryDocumentSnapshot<DocumentData>): Task {
  const d = snap.data()
  return {
    id: snap.id,
    userId: d.userId,
    title: d.title ?? '',
    description: d.description ?? '',
    completed: Boolean(d.completed),
    priority: d.priority ?? 'medium',
    dueDate: d.dueDate ?? null,
    order: typeof d.order === 'number' ? d.order : 0,
    createdAt: millis(d.createdAt),
    updatedAt: millis(d.updatedAt),
  }
}

/**
 * Real-time subscription. Returns the unsubscribe function, which the caller
 * MUST call on unmount to avoid memory leaks and listeners on a logged-out user.
 * Sorting happens on the client, so no composite index is needed.
 */
export function subscribeToTasks(
  userId: string,
  onData: (tasks: Task[]) => void,
  onError: (error: Error) => void,
): () => void {
  const q = query(tasksCol(), where('userId', '==', userId))
  return onSnapshot(q, (snap) => onData(snap.docs.map(fromDoc)), onError)
}

export async function createTask(userId: string, input: TaskInput, order: number): Promise<void> {
  await addDoc(tasksCol(), {
    userId,
    title: input.title.trim(),
    description: input.description.trim(),
    priority: input.priority,
    dueDate: input.dueDate,
    completed: false,
    order,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function updateTask(id: string, changes: TaskUpdate): Promise<void> {
  const clean: Record<string, unknown> = { ...changes, updatedAt: serverTimestamp() }
  if (typeof changes.title === 'string') clean.title = changes.title.trim()
  if (typeof changes.description === 'string') clean.description = changes.description.trim()
  await updateDoc(doc(db, 'tasks', id), clean)
}

export async function deleteTask(id: string): Promise<void> {
  await deleteDoc(doc(db, 'tasks', id))
}

/** Persist a new manual order in one atomic batch (drag & drop). */
export async function reorderTasks(orderedIds: string[]): Promise<void> {
  const batch = writeBatch(db)
  orderedIds.forEach((id, index) => batch.update(doc(db, 'tasks', id), { order: index, updatedAt: serverTimestamp() }))
  await batch.commit()
}
