import { invoke } from '@tauri-apps/api/core'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useAnchorStyle, usePopover, usePopoverId } from '../hooks/usePopover'
import { Popover } from './Popover'

export interface WorkspaceEntry {
  name: string
  path: string
  isActive: boolean
}

interface ProjectPickerProps {
  /** Currently active workspace. If undefined, no checkmark is shown. */
  activeWorkspace?: WorkspaceEntry
}

/**
 * Project picker. Trigger pill in the titlebar shows the active
 * project name (e.g., "al-adham"). Clicking opens a popover with
 * a list of recent workspaces and an "Open folder…" button at
 * the bottom.
 *
 * v1: Recent workspaces come from get_recent_workspaces() (Tauri
 * command, registered as a stub in a follow-up commit). The
 * active workspace is highlighted with a checkmark and is not
 * clickable to re-open. "Open folder…" invokes a native folder
 * picker (stubbed for v1).
 */
export const ProjectPicker: React.FC<ProjectPickerProps> = ({ activeWorkspace }) => {
  const popoverId = usePopoverId('project-picker')
  const { open, setOpen, triggerProps, contentProps } = usePopover({ contentId: popoverId })
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const anchorStyle = useAnchorStyle(triggerRef, open, 'below-start')

  const [workspaces, setWorkspaces] = useState<WorkspaceEntry[]>([])

  useEffect(() => {
    if (!open) return
    let cancelled = false
    void (async () => {
      try {
        const result = await invoke<WorkspaceEntry[]>('get_recent_workspaces')
        if (cancelled) return
        setWorkspaces(result)
      } catch {
        if (cancelled) return
        setWorkspaces([])
      }
    })()
    return () => {
      cancelled = true
    }
  }, [open])

  const handleOpen = useCallback(
    async (path: string) => {
      try {
        await invoke('open_workspace', { path })
        setOpen(false)
      } catch {
        setOpen(false)
      }
    },
    [setOpen]
  )

  const handleOpenFolder = useCallback(async () => {
    try {
      await invoke('open_folder_dialog')
      setOpen(false)
    } catch {
      setOpen(false)
    }
  }, [setOpen])

  const displayName =
    activeWorkspace?.name ?? workspaces.find((w) => w.isActive)?.name ?? 'Open project'

  return (
    <>
      <button ref={triggerRef} type="button" className="project-picker__trigger" {...triggerProps}>
        <span className="project-picker__name">{displayName}</span>
        <span className="project-picker__caret" aria-hidden="true">
          ▾
        </span>
      </button>
      <Popover
        open={open}
        contentProps={contentProps}
        anchorStyle={anchorStyle}
        className="project-picker"
      >
        <div className="project-picker__header">Recent Projects</div>
        <div
          className="project-picker__list"
          // biome-ignore lint/a11y/useSemanticElements: native <select> cannot render custom row content (check, name, path). listbox is correct here.
          role="listbox"
          tabIndex={0}
          aria-label="Recent projects"
        >
          {workspaces.length === 0 ? (
            <div className="project-picker__empty">No recent projects</div>
          ) : (
            workspaces.map((w) => {
              const isActive = w.isActive || (activeWorkspace && activeWorkspace.path === w.path)
              return (
                <button
                  type="button"
                  key={w.path}
                  role="option"
                  aria-selected={isActive}
                  className={`project-picker__row ${isActive ? 'active' : ''}`.trim()}
                  onClick={() => {
                    if (!isActive) void handleOpen(w.path)
                  }}
                  disabled={isActive}
                  title={isActive ? 'Currently open' : w.path}
                >
                  <span className="project-picker__row-check" aria-hidden="true">
                    {isActive ? '✓' : ''}
                  </span>
                  <span className="project-picker__row-main">
                    <span className="project-picker__row-name">{w.name}</span>
                    <span className="project-picker__row-path">{w.path}</span>
                  </span>
                </button>
              )
            })
          )}
        </div>
        <div className="project-picker__divider" />
        <button
          type="button"
          className="project-picker__open-folder"
          onClick={() => void handleOpenFolder()}
        >
          <span className="project-picker__open-folder-icon" aria-hidden="true">
            +
          </span>
          Open folder…
        </button>
      </Popover>
    </>
  )
}

export default ProjectPicker
