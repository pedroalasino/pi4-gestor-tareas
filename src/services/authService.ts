/** Thin wrappers over Firebase Auth so the rest of the app never imports Firebase directly. */
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth'
import { auth, googleProvider } from './firebase'
import type { AppUser, Credentials } from '../types/auth'

export const toAppUser = (u: User): AppUser => ({
  uid: u.uid,
  email: u.email,
  displayName: u.displayName,
})

export async function register({ email, password }: Credentials): Promise<void> {
  await createUserWithEmailAndPassword(auth, email.trim(), password)
}

export async function login({ email, password }: Credentials): Promise<void> {
  await signInWithEmailAndPassword(auth, email.trim(), password)
}

export async function loginWithGoogle(): Promise<void> {
  await signInWithPopup(auth, googleProvider)
}

export async function logout(): Promise<void> {
  await signOut(auth)
}

/** Observer pattern: Firebase calls us on login, logout and on page load with the persisted session. */
export function subscribeToAuth(callback: (user: AppUser | null) => void): () => void {
  return onAuthStateChanged(auth, (u) => callback(u ? toAppUser(u) : null))
}

export async function getIdToken(): Promise<string | null> {
  return auth.currentUser ? auth.currentUser.getIdToken() : null
}
