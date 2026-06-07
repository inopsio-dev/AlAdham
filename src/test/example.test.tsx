/**
 * Example test — replace with real component tests as the UI grows.
 * Demonstrates the Vitest + Testing Library + Tauri mock pattern.
 *
 * Run:  pnpm test
 * Watch: pnpm test:watch
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { invoke } from '@tauri-apps/api/core'

// A minimal component to illustrate the test pattern.
// Delete this file once real component tests exist.
function Greeting({ name }: { name: string }) {
  return <h1>Hello, {name}</h1>
}

describe('Greeting', () => {
  it('renders the name prop', () => {
    render(<Greeting name="Al Adham" />)
    expect(screen.getByRole('heading')).toHaveTextContent('Hello, Al Adham')
  })
})

describe('Tauri IPC mock', () => {
  it('invoke is mocked and does not throw', async () => {
    // The global mock in setup.ts intercepts invoke() so tests never
    // hit the real Tauri runtime. Override with vi.mocked() per test.
    const result = await invoke('any_command')
    expect(result).toBeUndefined()
    expect(invoke).toHaveBeenCalledWith('any_command')
    vi.mocked(invoke).mockResolvedValueOnce({ roots: ['/Users/dev/projects'] })
    const roots = await invoke('workspace_list_roots')
    expect(roots).toEqual({ roots: ['/Users/dev/projects'] })
  })
})
