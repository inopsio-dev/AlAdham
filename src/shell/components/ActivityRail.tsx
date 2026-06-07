import type { SidebarTab } from '../ShellProvider'
import { useShell } from '../useShell'
import IconButton from './IconButton'

export const ActivityRail: React.FC = () => {
  const { activeMode, sidebarTab, sidebarVisible, setMode, setSidebarTab, toggleSidebar } =
    useShell()

  const handleSidebarTabClick = (tab: SidebarTab) => {
    if (sidebarVisible && sidebarTab === tab) {
      toggleSidebar(false)
    } else {
      setSidebarTab(tab)
    }
  }

  return (
    <div
      style={{
        width: '48px',
        backgroundColor: 'var(--bg-surface-0)',
        borderRight: '1px solid var(--border-muted)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 0',
        height: '100%',
        flexShrink: 0,
      }}
    >
      {/* Top Section: Application Modes */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
        {/* App Logo Indicator */}
        <div
          style={{
            width: '28px',
            height: '28px',
            borderRadius: '6px',
            backgroundColor: 'var(--border-default)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '14px',
            fontWeight: 800,
            color: 'var(--accent-primary)',
            marginBottom: '8px',
            border: '1px solid var(--border-muted)',
          }}
        >
          A
        </div>

        {/* Home Mode */}
        <IconButton
          active={activeMode === 'home'}
          tooltip="Home Screen"
          onClick={() => setMode('home')}
          icon={
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          }
        />

        {/* Editor Mode */}
        <IconButton
          active={activeMode === 'editor'}
          tooltip="Editor Workspace"
          onClick={() => setMode('editor')}
          icon={
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M9 3v18" />
              <path d="M16 12h2" />
              <path d="M16 8h2" />
              <path d="M16 16h2" />
            </svg>
          }
        />

        {/* Sessions Mode */}
        <IconButton
          active={activeMode === 'sessions'}
          tooltip="Sessions Board"
          onClick={() => setMode('sessions')}
          icon={
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M3 9h18" />
              <path d="M9 21V9" />
              <path d="M15 21V9" />
            </svg>
          }
        />
      </div>

      {/* Bottom Section: Context Tabs */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
        {/* File Explorer Tab */}
        <IconButton
          active={sidebarVisible && sidebarTab === 'files'}
          tooltip="Explorer"
          onClick={() => handleSidebarTabClick('files')}
          icon={
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
              <path d="M14 2v4a2 2 0 0 0 2 2h4" />
            </svg>
          }
        />

        {/* Changes Tab */}
        <IconButton
          active={sidebarVisible && sidebarTab === 'changes'}
          tooltip="Source Control"
          onClick={() => handleSidebarTabClick('changes')}
          icon={
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="18" cy="18" r="3" />
              <circle cx="6" cy="6" r="3" />
              <circle cx="6" cy="18" r="3" />
              <path d="M18 15V9a4 4 0 0 0-4-4H9" />
              <line x1="6" y1="9" x2="6" y2="15" />
            </svg>
          }
        />

        {/* Settings Tab */}
        <IconButton
          active={sidebarVisible && sidebarTab === 'settings'}
          tooltip="Settings"
          onClick={() => handleSidebarTabClick('settings')}
          icon={
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          }
        />
      </div>
    </div>
  )
}
export default ActivityRail
