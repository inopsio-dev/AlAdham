import * as jestDomMatchers from '@testing-library/jest-dom/matchers'
// Global test setup — loaded before every Vitest test file.
// Extends Vitest's expect with @testing-library/jest-dom matchers:
//   toBeInTheDocument(), toBeVisible(), toHaveTextContent(), toHaveClass(), etc.
import { expect, vi } from 'vitest'
expect.extend(jestDomMatchers)

// Mock the Tauri IPC bridge so component tests don't crash when
// they import modules that call invoke() or listen().
// Override per-test with vi.mocked() or vi.spyOn() as needed.
vi.mock('@tauri-apps/api/core', () => ({
  invoke: vi.fn().mockResolvedValue(undefined),
}))

vi.mock('@tauri-apps/api/event', () => ({
  listen: vi.fn().mockResolvedValue(() => {}),
  emit: vi.fn().mockResolvedValue(undefined),
  once: vi.fn().mockResolvedValue(() => {}),
}))
