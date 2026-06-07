import type React from 'react'
import { useShell } from '../useShell'
import IconButton from './IconButton'

export const TitleBar: React.FC = () => {
  const {
    activeMode,
    sidebarVisible,
    rightPanelVisible,
    bottomPanelVisible,
    toggleSidebar,
    toggleRightPanel,
    toggleBottomPanel,
    resetLayout,
  } = useShell()

  // Mode label text
  const modeLabels = {
    home: 'Home',
    editor: 'Editor Workspace',
    sessions: 'Sessions Board',
  }

  return (
    <div
      data-tauri-drag-region
      style={{
        height: '40px',
        backgroundColor: 'var(--bg-surface-0)',
        borderBottom: '1px solid var(--border-muted)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 12px',
        userSelect: 'none',
        flexShrink: 0,
      }}
    >
      {/* Left: App Name and Window Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {/* Simple mock traffic lights spacer for macOS */}
        <div style={{ width: '64px', height: '12px' }} />
        <span
          style={{
            fontSize: '12px',
            fontWeight: 700,
            letterSpacing: '0.05em',
            color: 'var(--text-primary)',
          }}
        >
          AL ADHAM
        </span>
        <span
          style={{
            fontSize: '11px',
            color: 'var(--text-muted)',
            backgroundColor: 'var(--bg-surface-1)',
            padding: '2px 6px',
            borderRadius: '4px',
            border: '1px solid var(--border-default)',
            marginLeft: '4px',
          }}
        >
          {modeLabels[activeMode]}
        </span>
      </div>

      {/* Center: Command Trigger */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          backgroundColor: 'var(--bg-surface-1)',
          border: '1px solid var(--border-default)',
          borderRadius: '6px',
          padding: '4px 12px',
          width: '320px',
          cursor: 'pointer',
          height: '26px',
          justifyContent: 'space-between',
        }}
        onClick={() => alert('Command Bar (Ctrl+P / Cmd+P) placeholder triggered')}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--text-secondary)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
            Search or run commands...
          </span>
        </div>
        <kbd
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '9px',
            color: 'var(--text-muted)',
            backgroundColor: 'var(--bg-surface-0)',
            padding: '1px 4px',
            borderRadius: '3px',
            border: '1px solid var(--border-muted)',
          }}
        >
          ⌘P
        </kbd>
      </div>

      {/* Right: Layout controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        {/* Toggle Sidebar */}
        <IconButton
          active={sidebarVisible}
          tooltip="Toggle Sidebar"
          onClick={() => toggleSidebar()}
          icon={
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect width="18" height="18" x="3" y="3" rx="2" />
              <path d="M9 3v18" />
            </svg>
          }
        />

        {/* Toggle Bottom Panel */}
        <IconButton
          active={bottomPanelVisible}
          tooltip="Toggle Terminal Panel"
          onClick={() => toggleBottomPanel()}
          icon={
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect width="18" height="18" x="3" y="3" rx="2" />
              <path d="M3 15h18" />
            </svg>
          }
        />

        {/* Toggle Right Panel */}
        <IconButton
          active={rightPanelVisible}
          tooltip="Toggle Inspector Panel"
          onClick={() => toggleRightPanel()}
          icon={
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect width="18" height="18" x="3" y="3" rx="2" />
              <path d="M15 3v18" />
            </svg>
          }
        />

        <div
          style={{
            width: '1px',
            height: '16px',
            backgroundColor: 'var(--border-muted)',
            margin: '0 4px',
          }}
        />

        {/* Reset Layout */}
        <IconButton
          tooltip="Reset Layout"
          onClick={resetLayout}
          icon={
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
              <path d="M16 3h5v5" />
              <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
              <path d="M8 21H3v-5" />
            </svg>
          }
        />
      </div>
    </div>
  )
}
export default TitleBar
