import { useState } from 'react'
import type { SidebarTab } from '../ShellProvider'
import { useShell } from '../useShell'
import IconButton from './IconButton'
import PanelHeader from './PanelHeader'

export const PrimarySidebar: React.FC = () => {
  const { sidebarTab, sidebarWidth, toggleSidebar } = useShell()
  const [collapsedFolders, setCollapsedFolders] = useState<Record<string, boolean>>({})

  const toggleFolder = (folder: string) => {
    setCollapsedFolders((prev) => ({ ...prev, [folder]: !prev[folder] }))
  }

  const renderFiles = () => {
    const isFolderCollapsed = (path: string) => !!collapsedFolders[path]

    return (
      <div
        style={{
          padding: '8px',
          fontSize: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '2px',
        }}
      >
        {/* Workspace Root Node */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 6px',
            fontWeight: 600,
            color: 'var(--text-primary)',
          }}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
          </svg>
          al-adham
        </div>

        {/* Folder: src */}
        <div style={{ marginLeft: '12px' }}>
          <div
            onClick={() => toggleFolder('src')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 6px',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              borderRadius: '4px',
            }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <svg
              width="10"
              height="10"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              style={{
                transform: isFolderCollapsed('src') ? 'rotate(-90deg)' : 'rotate(0deg)',
                transition: 'transform 0.1s ease',
              }}
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
            </svg>
            src
          </div>

          {!isFolderCollapsed('src') && (
            <div
              style={{ marginLeft: '16px', display: 'flex', flexDirection: 'column', gap: '2px' }}
            >
              {/* Folder: shell */}
              <div>
                <div
                  onClick={() => toggleFolder('src/shell')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 6px',
                    cursor: 'pointer',
                    color: 'var(--text-secondary)',
                    borderRadius: '4px',
                  }}
                  onMouseOver={(e) =>
                    (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')
                  }
                  onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <svg
                    width="10"
                    height="10"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    style={{
                      transform: isFolderCollapsed('src/shell') ? 'rotate(-90deg)' : 'rotate(0deg)',
                      transition: 'transform 0.1s ease',
                    }}
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                  </svg>
                  shell
                </div>

                {!isFolderCollapsed('src/shell') && (
                  <div
                    style={{
                      marginLeft: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '2px',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <div
                      style={{
                        padding: '4px 6px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          color: 'var(--accent-primary)',
                          fontSize: '10px',
                        }}
                      >
                        TSX
                      </span>
                      ShellProvider.tsx
                    </div>
                    <div
                      style={{
                        padding: '4px 6px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          color: 'var(--accent-primary)',
                          fontSize: '10px',
                        }}
                      >
                        TS
                      </span>
                      useShell.ts
                    </div>
                  </div>
                )}
              </div>

              {/* Other Files */}
              <div
                style={{
                  padding: '4px 6px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: 'var(--text-secondary)',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--accent-primary)',
                    fontSize: '10px',
                  }}
                >
                  TSX
                </span>
                App.tsx
              </div>
              <div
                style={{
                  padding: '4px 6px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: 'var(--text-secondary)',
                }}
              >
                <span
                  style={{ fontFamily: 'var(--font-mono)', color: '#38bdf8', fontSize: '10px' }}
                >
                  CSS
                </span>
                index.css
              </div>
              <div
                style={{
                  padding: '4px 6px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: 'var(--text-secondary)',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--accent-primary)',
                    fontSize: '10px',
                  }}
                >
                  TSX
                </span>
                main.tsx
              </div>
            </div>
          )}
        </div>

        {/* Root Level Config Files */}
        <div
          style={{
            padding: '4px 6px',
            borderRadius: '4px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            color: 'var(--text-secondary)',
          }}
        >
          <span style={{ fontFamily: 'var(--font-mono)', color: '#f59e0b', fontSize: '10px' }}>
            JSON
          </span>
          package.json
        </div>
        <div
          style={{
            padding: '4px 6px',
            borderRadius: '4px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            color: 'var(--text-secondary)',
          }}
        >
          <span style={{ fontFamily: 'var(--font-mono)', color: '#3b82f6', fontSize: '10px' }}>
            TS
          </span>
          vite.config.ts
        </div>
      </div>
    )
  }

  const renderSessions = () => {
    const sessions = [
      { id: '1', name: 'Refactor Auth API', status: 'Running', time: '5m ago' },
      { id: '2', name: 'Setup Tauri IPC Bridge', status: 'Completed', time: '1h ago' },
      { id: '3', name: 'Fix SplitView Resizer bug', status: 'Failed', time: '2h ago' },
    ]

    return (
      <div
        style={{
          padding: '10px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          fontSize: '12px',
        }}
      >
        {sessions.map((s) => (
          <div
            key={s.id}
            style={{
              padding: '8px',
              backgroundColor: 'var(--bg-surface-1)',
              border: '1px solid var(--border-default)',
              borderRadius: '6px',
              cursor: 'pointer',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{s.name}</span>
              <span
                style={{
                  fontSize: '9px',
                  padding: '1px 5px',
                  borderRadius: '10px',
                  backgroundColor:
                    s.status === 'Running'
                      ? 'rgba(59, 130, 246, 0.15)'
                      : s.status === 'Completed'
                        ? 'rgba(16, 185, 129, 0.15)'
                        : 'rgba(239, 68, 68, 0.15)',
                  color:
                    s.status === 'Running'
                      ? '#60a5fa'
                      : s.status === 'Completed'
                        ? '#34d399'
                        : '#f87171',
                }}
              >
                {s.status}
              </span>
            </div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
              ID: {s.id} • {s.time}
            </div>
          </div>
        ))}
      </div>
    )
  }

  const renderChanges = () => {
    const changes = [
      { file: 'src/shell/ShellProvider.tsx', type: 'Modified', color: '#f59e0b' },
      { file: 'src/shell/hooks/useResizablePanel.ts', type: 'Added', color: '#10b981' },
      { file: 'src/index.css', type: 'Modified', color: '#f59e0b' },
    ]

    return (
      <div style={{ padding: '10px', fontSize: '12px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            color: 'var(--text-muted)',
            fontSize: '10px',
            marginBottom: '8px',
            fontWeight: 600,
          }}
        >
          <span>STAGED CHANGES</span>
          <span>3 files</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {changes.map((c) => (
            <div
              key={c.file}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '4px 6px',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)')}
              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <span
                style={{
                  color: 'var(--text-secondary)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                }}
              >
                {c.file.split('/').pop()}
              </span>
              <span style={{ color: c.color, fontSize: '10px', fontWeight: 600 }}>{c.type[0]}</span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const renderSettings = () => {
    return (
      <div
        style={{
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          fontSize: '12px',
        }}
      >
        <div>
          <label
            style={{
              display: 'block',
              fontWeight: 600,
              marginBottom: '4px',
              color: 'var(--text-primary)',
            }}
          >
            Theme
          </label>
          <select
            disabled
            style={{
              width: '100%',
              backgroundColor: 'var(--bg-surface-1)',
              border: '1px solid var(--border-default)',
              color: 'var(--text-primary)',
              borderRadius: '4px',
              padding: '6px',
              fontSize: '11px',
            }}
          >
            <option>Restrained Graphite (Default)</option>
          </select>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid var(--border-muted)',
            paddingTop: '10px',
          }}
        >
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Telemetry</div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
              Help improve Al Adham Desktop
            </div>
          </div>
          <input type="checkbox" defaultChecked style={{ accentColor: 'var(--accent-primary)' }} />
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid var(--border-muted)',
            paddingTop: '10px',
          }}
        >
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Auto Save</div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
              Save changes automatically
            </div>
          </div>
          <input type="checkbox" defaultChecked style={{ accentColor: 'var(--accent-primary)' }} />
        </div>
      </div>
    )
  }

  const titles: Record<SidebarTab, string> = {
    files: 'Explorer',
    sessions: 'Sessions',
    changes: 'Source Control',
    settings: 'Settings',
  }

  const contentRenderers: Record<SidebarTab, () => React.ReactNode> = {
    files: renderFiles,
    sessions: renderSessions,
    changes: renderChanges,
    settings: renderSettings,
  }

  return (
    <div
      style={{
        width: `${sidebarWidth}px`,
        backgroundColor: 'var(--bg-surface-0)',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        overflow: 'hidden',
      }}
    >
      <PanelHeader title={titles[sidebarTab]}>
        <IconButton
          tooltip="Collapse Sidebar"
          onClick={() => toggleSidebar(false)}
          icon={
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          }
        />
      </PanelHeader>

      <div style={{ flex: 1, overflowY: 'auto' }}>{contentRenderers[sidebarTab]()}</div>
    </div>
  )
}
export default PrimarySidebar
