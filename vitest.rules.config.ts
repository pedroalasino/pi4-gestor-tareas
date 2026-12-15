import { defineConfig } from 'vitest/config'

// Separate config: these tests need the Firestore emulator running (npm run test:rules).
export default defineConfig({
  test: {
    include: ['tests/rules/**/*.test.ts'],
    environment: 'node',
    testTimeout: 20000,
  },
})
