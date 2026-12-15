/**
 * Firebase initialization. The only place that knows the config.
 * Values come from environment variables (VITE_*), never from the code.
 */
import { initializeApp, type FirebaseOptions } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig: FirebaseOptions = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const missing = Object.entries(firebaseConfig)
  .filter(([, v]) => !v)
  .map(([k]) => k)
if (missing.length) {
  // Fail loudly in development instead of a cryptic Firebase error later.
  console.error(`Missing Firebase env vars: ${missing.join(', ')}. Copy .env.example to .env and fill it in.`)
}

export const app = initializeApp(firebaseConfig)
/** Authentication: user identities and sessions. */
export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()
/** Firestore: the tasks data. */
export const db = getFirestore(app)
