import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    // Use jsdom to simulate a browser DOM environment for React component tests.
    // Tauri-specific IPC calls (invoke, event listeners) must be mocked in tests
    // because the Tauri runtime is not available in the jsdom environment.
    environment: 'jsdom',

    // Load @testing-library/jest-dom matchers globally (toBeInTheDocument, etc.)
    setupFiles: ['./src/test/setup.ts'],

    // Include both .test. and .spec. files under src/
    include: ['src/**/*.{test,spec}.{ts,tsx}'],

    // Exclude E2E tests — those run via Playwright, not Vitest
    exclude: ['src/test/e2e/**', 'node_modules', 'dist'],

    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'html'],
      reportsDirectory: './coverage',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/test/**',
        'src/main.tsx',
        'src/**/*.d.ts',
        'src/**/*.stories.{ts,tsx}',
      ],
      // Thresholds enforced in CI — keep these as the floor, not the target
      thresholds: {
        lines: 60,
        functions: 60,
        branches: 55,
        statements: 60,
      },
    },
  },
})
