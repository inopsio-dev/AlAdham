import { invoke } from '@tauri-apps/api/core'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BranchPicker } from './BranchPicker'

const SAMPLE_BRANCHES = [
  {
    name: 'main',
    isActive: true,
    isRemote: false,
    author: 'Ilyass',
    relativeTime: '2h ago',
    commitMessage: 'feat: init shell',
  },
  {
    name: 'develop',
    isActive: false,
    isRemote: false,
    author: 'Ilyass',
    relativeTime: '20h ago',
    commitMessage: 'ci: deploy',
  },
  {
    name: 'feature/header-design',
    isActive: false,
    isRemote: false,
    author: 'Ilyass',
    relativeTime: '1h ago',
    commitMessage: 'wip: titlebar',
  },
  {
    name: 'origin/main',
    isActive: false,
    isRemote: true,
    author: 'dev-ino',
    relativeTime: '4d ago',
    commitMessage: 'chore: promote',
  },
]

describe('BranchPicker', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    cleanup()
  })

  it('renders the active branch name on the trigger pill', async () => {
    vi.mocked(invoke).mockResolvedValue(SAMPLE_BRANCHES)
    render(<BranchPicker />)
    // The trigger is always visible (whether the popover is open or not).
    expect(screen.getByText('main')).toBeInTheDocument()
  })

  it('falls back to "main" when invoke returns an empty list', async () => {
    vi.mocked(invoke).mockResolvedValue([])
    render(<BranchPicker />)
    expect(screen.getByText('main')).toBeInTheDocument()
  })

  it('filters the branch list when the user types in the search input', async () => {
    vi.mocked(invoke).mockResolvedValue(SAMPLE_BRANCHES)
    const user = userEvent.setup()
    render(<BranchPicker />)

    // Open the popover by clicking the trigger.
    const trigger = screen.getByRole('button', { name: /main/ })
    await user.click(trigger)

    // Wait for the list to render after the invoke resolves.
    const search = await screen.findByPlaceholderText('Switch branch…')

    // All 3 local branches should be visible at first.
    // Accessible names concatenate row-name + row-meta with no separator,
    // so we use findByRole to wait for the async invoke to resolve and
    // the listbox rows to render (the search input mounts before the
    // data lands). The regex `/^main[^/]/` matches the "main" row's name
    // ("mainIlyass · …") but not "origin/main" ("origin/maindev-ino · …").
    expect(await screen.findByRole('option', { name: /^main[^/]/ })).toBeInTheDocument()
    expect(await screen.findByRole('option', { name: /develop/ })).toBeInTheDocument()
    expect(
      await screen.findByRole('option', { name: /feature\/header-design/ })
    ).toBeInTheDocument()

    // Type "feat" — only feature/header-design should remain.
    await user.type(search, 'feat')

    await waitFor(() => {
      expect(screen.queryByRole('option', { name: /develop/ })).not.toBeInTheDocument()
    })
    expect(screen.getByRole('option', { name: /feature\/header-design/ })).toBeInTheDocument()

    // Clear and type something that matches nothing.
    await user.clear(search)
    await user.type(search, 'zzz-no-match')

    await waitFor(() => {
      expect(screen.getByText(/No branches match/)).toBeInTheDocument()
    })
  })
})
