import type React from 'react'
import { useShell } from '../useShell'

export const StatusBar: React.FC = () => {
  const {
    sidebarVisible,
    rightPanelVisible,
    bottomPanelVisible,
    toggleSidebar,
    toggleRightPanel,
    toggleBottomPanel,
  } = useShell()

  return (
    <div
      style={{
        height: '24px',
        backgroundColor: 'var(--bg-surface-0)',
        borderTop: '1px solid var(--border-muted)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 12px',
        fontSize: '11px',
        color: 'var(--text-secondary)',
        fontFamily: 'var(--font-sans)',
        userSelect: 'none',
        flexShrink: 0,
      }}
    >
      {/* Left side: Branch and Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M6 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
            <path d="M18 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
            <line x1="6" y1="12" x2="6" y2="4" />
            <line x1="18" y1="18" x2="18" y2="12" />
            <path d="M6 4h12" />
          </svg>
          <span style={{ fontWeight: 500, fontFamily: 'var(--font-mono)' }}>git:main</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span
            style={{
              width: '6px',
              height: '6px',
              backgroundColor: '#10b981', // green dot
              borderRadius: '50%',
              display: 'inline-block',
            }}
          />
          <span>Tauri Bridge Connected</span>
        </div>
      </div>

      {/* Center: current execution task status */}
      <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
        <span>Al Adham V1.0.0 • Idle</span>
      </div>

      {/* Right side: quick view toggles */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {/* Sidebar Toggle Indicator */}
        <span
          onClick={() => toggleSidebar()}
          style={{
            cursor: 'pointer',
            color: sidebarVisible ? 'var(--text-primary)' : 'var(--text-muted)',
            fontWeight: sidebarVisible ? 600 : 400,
          }}
        >
          Sidebar
        </span>

        {/* Bottom Panel Toggle Indicator */}
        <span
          onClick={() => toggleBottomPanel()}
          style={{
            cursor: 'pointer',
            color: bottomPanelVisible ? 'var(--text-primary)' : 'var(--text-muted)',
            fontWeight: bottomPanelVisible ? 600 : 400,
          }}
        >
          Terminal
        </span>

        {/* Right Panel Toggle Indicator */}
        <span
          onClick={() => toggleRightPanel()}
          style={{
            cursor: 'pointer',
            color: rightPanelVisible ? 'var(--text-primary)' : 'var(--text-muted)',
            fontWeight: rightPanelVisible ? 600 : 400,
          }}
        >
          Inspector
        </span>
      </div>
    </div>
  )
}
export default StatusBar
