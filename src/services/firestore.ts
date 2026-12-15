/** Firestore lives in its own module so it is only downloaded with the Tasks page. */
import { getFirestore } from 'firebase/firestore'
import { app } from './firebase'

/** Firestore: the tasks data. */
export const db = getFirestore(app)
