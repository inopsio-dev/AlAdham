import type { RightPanelTab } from '../ShellProvider'
import { useShell } from '../useShell'
import IconButton from './IconButton'
import PanelHeader from './PanelHeader'

export const RightContextPanel: React.FC = () => {
  const { rightPanelTab, rightPanelWidth, toggleRightPanel, setRightPanelTab } = useShell()

  const renderDetails = () => {
    return (
      <div
        style={{
          padding: '12px',
          fontSize: '11px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          color: 'var(--text-secondary)',
        }}
      >
        <div>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
            System State
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              <tr style={{ borderBottom: '1px solid var(--border-muted)' }}>
                <td style={{ padding: '4px 0', color: 'var(--text-muted)' }}>OS Target</td>
                <td
                  style={{ padding: '4px 0', textAlign: 'right', fontFamily: 'var(--font-mono)' }}
                >
                  macOS
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--border-muted)' }}>
                <td style={{ padding: '4px 0', color: 'var(--text-muted)' }}>Tauri Core</td>
                <td
                  style={{ padding: '4px 0', textAlign: 'right', fontFamily: 'var(--font-mono)' }}
                >
                  v2.11.2
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid var(--border-muted)' }}>
                <td style={{ padding: '4px 0', color: 'var(--text-muted)' }}>React version</td>
                <td
                  style={{ padding: '4px 0', textAlign: 'right', fontFamily: 'var(--font-mono)' }}
                >
                  19.2.6
                </td>
              </tr>
              <tr>
                <td style={{ padding: '4px 0', color: 'var(--text-muted)' }}>API Status</td>
                <td
                  style={{
                    padding: '4px 0',
                    textAlign: 'right',
                    color: '#10b981',
                    fontWeight: 600,
                  }}
                >
                  CONNECTED
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: '8px' }}>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
            Agent Memory Usage
          </div>
          <div
            style={{
              height: '6px',
              backgroundColor: 'var(--border-default)',
              borderRadius: '3px',
              overflow: 'hidden',
              marginBottom: '4px',
            }}
          >
            <div
              style={{ width: '37%', height: '100%', backgroundColor: 'var(--accent-primary)' }}
            />
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              color: 'var(--text-muted)',
              fontSize: '10px',
            }}
          >
            <span>37% Context capacity</span>
            <span>3,072 / 8,192 tokens</span>
          </div>
        </div>
      </div>
    )
  }

  const renderMemory = () => {
    const memoryFacts = [
      'Project runs on port 5173',
      'Uses pnpm for dependency management',
      'Target bundle is com.inopsio.aladham',
      'Custom TitleBar needs Tauri drag region support',
    ]

    return (
      <div
        style={{
          padding: '12px',
          fontSize: '11px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>
          AGENT LONG-TERM KNOWLEDGE:
        </span>
        {memoryFacts.map((fact, i) => (
          <div
            key={i}
            style={{
              padding: '6px 8px',
              backgroundColor: 'var(--bg-surface-1)',
              borderLeft: '2px solid var(--accent-primary)',
              color: 'var(--text-secondary)',
              borderRadius: '0 4px 4px 0',
            }}
          >
            {fact}
          </div>
        ))}
      </div>
    )
  }

  const renderLogs = () => {
    const logs = [
      { time: '18:25:01', level: 'info', msg: 'Tauri dev server started' },
      { time: '18:25:03', level: 'debug', msg: 'IPC channel initialized' },
      { time: '18:25:05', level: 'warn', msg: 'Ignoring duplicate plugin load' },
      { time: '18:25:12', level: 'info', msg: 'Shell context created' },
    ]

    return (
      <div
        style={{
          padding: '8px',
          fontSize: '10px',
          fontFamily: 'var(--font-mono)',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
        }}
      >
        {logs.map((log, i) => (
          <div key={i} style={{ display: 'flex', gap: '6px' }}>
            <span style={{ color: 'var(--text-muted)' }}>[{log.time}]</span>
            <span
              style={{
                color:
                  log.level === 'warn'
                    ? '#f59e0b'
                    : log.level === 'error'
                      ? '#ef4444'
                      : 'var(--text-secondary)',
                fontWeight: 600,
              }}
            >
              {log.level.toUpperCase()}
            </span>
            <span style={{ color: 'var(--text-primary)', wordBreak: 'break-all' }}>{log.msg}</span>
          </div>
        ))}
      </div>
    )
  }

  const titles: Record<RightPanelTab, string> = {
    details: 'Details',
    memory: 'Long-term Memory',
    logs: 'System Logs',
  }

  const contentRenderers: Record<RightPanelTab, () => React.ReactNode> = {
    details: renderDetails,
    memory: renderMemory,
    logs: renderLogs,
  }

  return (
    <div
      style={{
        width: `${rightPanelWidth}px`,
        backgroundColor: 'var(--bg-surface-0)',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        overflow: 'hidden',
        borderLeft: '1px solid var(--border-muted)',
      }}
    >
      {/* Panel Selector Header */}
      <PanelHeader title={titles[rightPanelTab]}>
        <div style={{ display: 'flex', gap: '2px', marginRight: '6px' }}>
          <IconButton
            active={rightPanelTab === 'details'}
            onClick={() => setRightPanelTab('details')}
            tooltip="Details"
            icon={
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
            }
          />
          <IconButton
            active={rightPanelTab === 'memory'}
            onClick={() => setRightPanelTab('memory')}
            tooltip="Agent Memory"
            icon={
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            }
          />
          <IconButton
            active={rightPanelTab === 'logs'}
            onClick={() => setRightPanelTab('logs')}
            tooltip="Logs"
            icon={
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <line x1="4" y1="9" x2="20" y2="9" />
                <line x1="4" y1="15" x2="20" y2="15" />
                <line x1="10" y1="3" x2="8" y2="21" />
                <line x1="16" y1="3" x2="14" y2="21" />
              </svg>
            }
          />
        </div>
        <IconButton
          tooltip="Collapse Inspector"
          onClick={() => toggleRightPanel(false)}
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

      <div style={{ flex: 1, overflowY: 'auto' }}>{contentRenderers[rightPanelTab]()}</div>
    </div>
  )
}
export default RightContextPanel
