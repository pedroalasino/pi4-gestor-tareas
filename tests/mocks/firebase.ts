/**
 * Fake replacement for src/services/firebase.ts, registered for every test in setup.ts.
 * Tests never initialize the real Firebase SDK or touch the network.
 */
export const app = {}
export const auth = { currentUser: null }
export const googleProvider = {}
export const db = {}
