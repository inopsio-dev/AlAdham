import { invoke } from '@tauri-apps/api/core'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ProjectPicker, type WorkspaceEntry } from './ProjectPicker'

const SAMPLE_WORKSPACES: WorkspaceEntry[] = [
  { name: 'al-adham', path: '~/lab/al-adham', isActive: true },
  { name: 'inopsio.com', path: '~/lab/inopsio', isActive: false },
]

describe('ProjectPicker', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    cleanup()
  })

  it('renders the active workspace name on the trigger pill', () => {
    render(<ProjectPicker activeWorkspace={SAMPLE_WORKSPACES[0]} />)
    expect(screen.getByText('al-adham')).toBeInTheDocument()
  })

  it('renders the active workspace row with a checkmark inside the popover', async () => {
    vi.mocked(invoke).mockResolvedValue(SAMPLE_WORKSPACES)
    const user = userEvent.setup()
    render(<ProjectPicker activeWorkspace={SAMPLE_WORKSPACES[0]} />)

    const trigger = screen.getByRole('button', { name: /al-adham/ })
    await user.click(trigger)

    const activeRow = await screen.findByRole('option', { name: /al-adham/ })
    expect(activeRow).toBeInTheDocument()
    expect(activeRow).toHaveAttribute('aria-selected', 'true')
    expect(activeRow).toBeDisabled()
    // The checkmark glyph is the row's first visual element.
    expect(activeRow.textContent).toContain('✓')
  })

  it('shows a non-active row as clickable and without a checkmark', async () => {
    vi.mocked(invoke).mockResolvedValue(SAMPLE_WORKSPACES)
    const user = userEvent.setup()
    render(<ProjectPicker activeWorkspace={SAMPLE_WORKSPACES[0]} />)

    await user.click(screen.getByRole('button', { name: /al-adham/ }))

    const inactiveRow = await screen.findByRole('option', { name: /inopsio\.com/ })
    expect(inactiveRow).toBeInTheDocument()
    expect(inactiveRow).toHaveAttribute('aria-selected', 'false')
    expect(inactiveRow).not.toBeDisabled()
    expect(inactiveRow.textContent).not.toContain('✓')
  })
})
