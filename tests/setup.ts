import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// No test talks to the real Firebase: the init module is always replaced by a fake.
vi.mock('../src/services/firebase', () => import('./mocks/firebase'))
vi.mock('../src/services/firestore', () => import('./mocks/firestore'))

afterEach(() => cleanup())
