import { invoke } from '@tauri-apps/api/core'
import type { KeyboardEvent } from 'react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAnchorStyle, usePopover, usePopoverId } from '../hooks/usePopover'
import { Popover } from './Popover'

export interface BranchEntry {
  name: string
  isActive: boolean
  isRemote: boolean
  author: string
  relativeTime: string
  commitMessage: string
}

type Tab = 'branches' | 'stash'

interface FlatRow {
  kind: 'branch' | 'remote-header' | 'empty'
  branch?: BranchEntry
}

function truncate(s: string, max = 48): string {
  if (s.length <= max) return s
  return `${s.slice(0, max - 1)}…`
}

function filterAndFlatten(branches: BranchEntry[], query: string): FlatRow[] {
  const q = query.trim().toLowerCase()
  const matches = (b: BranchEntry) => q === '' || b.name.toLowerCase().includes(q)
  const locals = branches.filter((b) => !b.isRemote && matches(b))
  const remotes = branches.filter((b) => b.isRemote && matches(b))
  const rows: FlatRow[] = []
  for (const b of locals) rows.push({ kind: 'branch', branch: b })
  if (remotes.length > 0) {
    rows.push({ kind: 'remote-header' })
    for (const b of remotes) rows.push({ kind: 'branch', branch: b })
  }
  if (rows.length === 0) rows.push({ kind: 'empty' })
  return rows
}

/**
 * Branch picker. Trigger pill in the titlebar shows the active
 * branch (e.g., "main"). Clicking opens a popover with two tabs
 * (Branches, Stash), a search input, and a list of branches.
 *
 * v1: only the Branches tab is wired. Stash is rendered as an
 * empty state (no data source yet). Local branches first, then
 * a "remote" separator, then remote branches.
 *
 * Click a non-active branch to invoke `git_checkout`. Click the
 * active branch to no-op (just close). Up/Down/Enter/Escape
 * keyboard navigation.
 */
export const BranchPicker: React.FC = () => {
  const popoverId = usePopoverId('branch-picker')
  const { open, setOpen, triggerProps, contentProps } = usePopover({ contentId: popoverId })
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const anchorStyle = useAnchorStyle(triggerRef, open, 'below-start')

  const [tab, setTab] = useState<Tab>('branches')
  const [query, setQuery] = useState('')
  const [branches, setBranches] = useState<BranchEntry[]>([])
  const [activeBranchName, setActiveBranchName] = useState<string>('main')
  const [focusedIndex, setFocusedIndex] = useState(0)

  // Fetch branches when the popover opens.
  useEffect(() => {
    if (!open) return
    let cancelled = false
    void (async () => {
      try {
        const result = await invoke<BranchEntry[]>('git_list_branches')
        if (cancelled) return
        setBranches(result)
        const active = result.find((b) => b.isActive)
        if (active) setActiveBranchName(active.name)
      } catch {
        if (cancelled) return
        setBranches([])
      }
    })()
    return () => {
      cancelled = true
    }
  }, [open])

  const rows = useMemo(() => filterAndFlatten(branches, query), [branches, query])
  const selectableIndices = useMemo(
    () => rows.flatMap((r, i) => (r.kind === 'branch' ? [i] : [])),
    [rows]
  )

  // Reset focus index inline in the handlers that change the row set
  // (search input, tab switch) instead of in a useEffect, so we do not
  // need a deps array that mentions values not referenced in the body.

  const handleSelect = useCallback(
    async (entry: BranchEntry) => {
      if (entry.isActive) {
        setOpen(false)
        return
      }
      try {
        await invoke('git_checkout', { branch: entry.name })
        setActiveBranchName(entry.name)
        setBranches((prev) => prev.map((b) => ({ ...b, isActive: b.name === entry.name })))
        setOpen(false)
      } catch {
        // Stub: swallow the error so the UI does not crash in v1.
        setOpen(false)
      }
    },
    [setOpen]
  )

  const handleKeyDownOnList = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (selectableIndices.length === 0) return
      const current = selectableIndices.indexOf(focusedIndex)
      const idx = current === -1 ? 0 : current
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        const next = selectableIndices[(idx + 1) % selectableIndices.length]
        if (next !== undefined) setFocusedIndex(next)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        const prev =
          selectableIndices[(idx - 1 + selectableIndices.length) % selectableIndices.length]
        if (prev !== undefined) setFocusedIndex(prev)
      } else if (e.key === 'Enter') {
        e.preventDefault()
        const target = rows[focusedIndex]
        if (target?.kind === 'branch' && target.branch) {
          void handleSelect(target.branch)
        }
      }
    },
    [focusedIndex, handleSelect, rows, selectableIndices]
  )

  return (
    <>
      <button ref={triggerRef} type="button" className="branch-picker__trigger" {...triggerProps}>
        <span className="branch-picker__icon" aria-hidden="true">
          ⎇
        </span>
        <span className="branch-picker__name">{activeBranchName}</span>
        <span className="branch-picker__caret" aria-hidden="true">
          ▾
        </span>
      </button>
      <Popover
        open={open}
        contentProps={contentProps}
        anchorStyle={anchorStyle}
        className="branch-picker"
      >
        {/* biome-ignore lint/a11y/useSemanticElements: tablist has no native HTML equivalent */}
        <div className="branch-picker__tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'branches'}
            className={`branch-picker__tab ${tab === 'branches' ? 'active' : ''}`.trim()}
            onClick={() => {
              setTab('branches')
              setFocusedIndex(0)
            }}
          >
            Branches
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'stash'}
            className={`branch-picker__tab ${tab === 'stash' ? 'active' : ''}`.trim()}
            onClick={() => {
              setTab('stash')
              setFocusedIndex(0)
            }}
          >
            Stash
          </button>
        </div>
        {tab === 'branches' ? (
          <>
            <input
              type="text"
              className="branch-picker__search"
              placeholder="Switch branch…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setFocusedIndex(0)
              }}
              aria-label="Search branches"
            />
            <div
              className="branch-picker__list"
              // biome-ignore lint/a11y/useSemanticElements: native <select> cannot render custom row content (icon, author, time, commit). listbox is correct here.
              role="listbox"
              tabIndex={0}
              aria-label="Branches"
              aria-activedescendant={
                rows[focusedIndex]?.kind === 'branch' && rows[focusedIndex]?.branch
                  ? `branch-row-${rows[focusedIndex].branch.name}`
                  : undefined
              }
              onKeyDown={handleKeyDownOnList}
            >
              {rows.map((row, i) => {
                if (row.kind === 'remote-header') {
                  return (
                    <div key="remote-header" className="branch-picker__separator">
                      ── remote ──
                    </div>
                  )
                }
                if (row.kind === 'empty') {
                  return (
                    <div key="empty" className="branch-picker__empty">
                      No branches match "{query}"
                    </div>
                  )
                }
                const b = row.branch as BranchEntry
                const isFocused = i === focusedIndex
                return (
                  <button
                    type="button"
                    id={`branch-row-${b.name}`}
                    key={b.name}
                    role="option"
                    aria-selected={b.isActive}
                    className={`branch-picker__row ${isFocused ? 'focused' : ''} ${
                      b.isActive ? 'active' : ''
                    }`.trim()}
                    onClick={() => void handleSelect(b)}
                    onMouseEnter={() => setFocusedIndex(i)}
                  >
                    <span className="branch-picker__row-icon" aria-hidden="true">
                      {b.isActive ? '✓' : b.isRemote ? '⎁' : '⎇'}
                    </span>
                    <span className="branch-picker__row-main">
                      <span className="branch-picker__row-name">{b.name}</span>
                      <span className="branch-picker__row-meta">
                        {b.author} · {b.relativeTime} · {truncate(b.commitMessage)}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </>
        ) : (
          <div className="branch-picker__empty">No stash entries</div>
        )}
      </Popover>
    </>
  )
}

export default BranchPicker
