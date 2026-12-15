// @vitest-environment node
/**
 * Security rules test against the Firestore EMULATOR (never the real database).
 * Answers the key question of milestone 5: can user A read user B's tasks? It must not.
 *
 * Run:  npm run test:rules   (needs Java installed; downloads the emulator the first time)
 */
import { deleteApp, initializeApp, type FirebaseApp } from 'firebase/app'
import {
  addDoc, collection, connectFirestoreEmulator, deleteDoc, doc, getDoc, getDocs,
  getFirestore, query, setDoc, updateDoc, where, type Firestore,
} from 'firebase/firestore'
import { afterAll, describe, expect, it } from 'vitest'

const PROJECT_ID = 'demo-pi4' // "demo-" projects never touch real Firebase
const apps: FirebaseApp[] = []

function dbAs(uid: string | null): Firestore {
  const app = initializeApp({ projectId: PROJECT_ID, apiKey: 'fake' }, `app-${uid ?? 'anon'}-${apps.length}`)
  apps.push(app)
  const db = getFirestore(app)
  connectFirestoreEmulator(db, '127.0.0.1', 8080, uid ? { mockUserToken: { user_id: uid } } : undefined)
  return db
}

const task = (userId: string, title = 'Tarea') => ({
  userId, title, description: '', completed: false, priority: 'medium', dueDate: null, order: 0,
})

const alice = dbAs('alice')
const bob = dbAs('bob')
const anon = dbAs(null)

afterAll(async () => {
  await Promise.all(apps.map((a) => deleteApp(a)))
})

describe('firestore.rules: tasks', () => {
  it('lets a user create and read their own task', async () => {
    const ref = await addDoc(collection(alice, 'tasks'), task('alice'))
    const snap = await getDoc(ref)
    expect(snap.data()?.userId).toBe('alice')
  })

  it("blocks user B from reading user A's task", async () => {
    const ref = await addDoc(collection(alice, 'tasks'), task('alice', 'Privada'))
    await expect(getDoc(doc(bob, 'tasks', ref.id))).rejects.toThrow(/permission/i)
  })

  it("blocks querying another user's tasks, even filtering by their userId", async () => {
    await expect(getDocs(query(collection(bob, 'tasks'), where('userId', '==', 'alice')))).rejects.toThrow(/permission/i)
  })

  it("blocks editing or deleting another user's task", async () => {
    const ref = await addDoc(collection(alice, 'tasks'), task('alice'))
    await expect(updateDoc(doc(bob, 'tasks', ref.id), { completed: true })).rejects.toThrow(/permission/i)
    await expect(deleteDoc(doc(bob, 'tasks', ref.id))).rejects.toThrow(/permission/i)
  })

  it('blocks creating a task on behalf of someone else', async () => {
    await expect(addDoc(collection(bob, 'tasks'), task('alice'))).rejects.toThrow(/permission/i)
  })

  it('blocks giving a task away by changing its userId', async () => {
    const ref = await addDoc(collection(alice, 'tasks'), task('alice'))
    await expect(updateDoc(ref, { userId: 'bob' })).rejects.toThrow(/permission/i)
  })

  it('rejects invalid data (empty title, unknown priority, extra fields)', async () => {
    await expect(addDoc(collection(alice, 'tasks'), task('alice', ''))).rejects.toThrow(/permission/i)
    await expect(addDoc(collection(alice, 'tasks'), { ...task('alice'), priority: 'urgent' })).rejects.toThrow(/permission/i)
    await expect(addDoc(collection(alice, 'tasks'), { ...task('alice'), isAdmin: true })).rejects.toThrow(/permission/i)
  })

  it('blocks anonymous visitors and any other collection', async () => {
    await expect(getDocs(query(collection(anon, 'tasks'), where('userId', '==', 'alice')))).rejects.toThrow(/permission/i)
    await expect(setDoc(doc(alice, 'users', 'alice'), { x: 1 })).rejects.toThrow(/permission/i)
  })
})
