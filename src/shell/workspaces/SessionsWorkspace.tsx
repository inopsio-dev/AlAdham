import type React from 'react'

interface TaskStep {
  id: string
  title: string
  status: 'completed' | 'running' | 'pending' | 'failed'
  description: string
}

export const SessionsWorkspace: React.FC = () => {
  const steps: TaskStep[] = [
    {
      id: 'step-1',
      title: 'Analyze directory structure',
      status: 'completed',
      description: 'Scanned project root and located boilerplate files in src/',
    },
    {
      id: 'step-2',
      title: 'Write custom ResizableHandle and SplitView',
      status: 'completed',
      description: 'Implemented pointer drag listeners and width clamping constraints',
    },
    {
      id: 'step-3',
      title: 'Setup ShellProvider and hooks',
      status: 'completed',
      description: 'Wired up React context to track state variables for layout panels',
    },
    {
      id: 'step-4',
      title: 'Integrate into App.tsx and launch preview',
      status: 'running',
      description: 'Mounting AppFrame layout container and verifying render',
    },
    {
      id: 'step-5',
      title: 'Verify Tauri drag region capability',
      status: 'pending',
      description: 'Test application dragging in Tauri Webview container',
    },
  ]

  const getStatusIcon = (status: TaskStep['status']) => {
    switch (status) {
      case 'completed':
        return (
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#10b981"
            strokeWidth="3"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        )
      case 'running':
        return (
          <div
            style={{
              width: '10px',
              height: '10px',
              border: '2px solid var(--accent-primary)',
              borderTopColor: 'transparent',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
            }}
          />
        )
      case 'failed':
        return (
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#ef4444"
            strokeWidth="3"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        )
      default:
        return (
          <div
            style={{
              width: '8px',
              height: '8px',
              backgroundColor: 'var(--text-muted)',
              borderRadius: '50%',
            }}
          />
        )
    }
  }

  const getStatusText = (status: TaskStep['status']) => {
    return status.charAt(0).toUpperCase() + status.slice(1)
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        backgroundColor: 'var(--bg-surface-1)',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      {/* Session Title/Summary Header */}
      <div
        style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--border-muted)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: 'var(--bg-surface-0)',
          flexShrink: 0,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Refactor Auth API
            </span>
            <span
              style={{
                fontSize: '10px',
                padding: '2px 6px',
                borderRadius: '4px',
                backgroundColor: 'rgba(59, 130, 246, 0.15)',
                color: '#60a5fa',
                fontWeight: 600,
              }}
            >
              RUNNING
            </span>
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            Session ID: session-9fc13a • Started 5m ago by user
          </div>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            style={{
              backgroundColor: 'var(--bg-surface-2)',
              border: '1px solid var(--border-default)',
              color: '#ef4444',
              fontWeight: 600,
              fontSize: '11px',
              padding: '6px 12px',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
            onClick={() => alert('Aborting session')}
          >
            Cancel Session
          </button>
        </div>
      </div>

      {/* Orchestration Columns */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', padding: '16px', gap: '16px' }}>
        {/* Left Column: Task Plan List */}
        <div
          style={{
            flex: 1,
            backgroundColor: 'var(--bg-surface-0)',
            border: '1px solid var(--border-default)',
            borderRadius: '8px',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '10px 12px',
              borderBottom: '1px solid var(--border-muted)',
              fontSize: '11px',
              fontWeight: 700,
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Agent Task Execution Plan
          </div>
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            {steps.map((step) => (
              <div
                key={step.id}
                style={{
                  padding: '10px',
                  backgroundColor:
                    step.status === 'running' ? 'var(--bg-active)' : 'var(--bg-surface-1)',
                  border:
                    step.status === 'running'
                      ? '1px solid var(--accent-primary)'
                      : '1px solid var(--border-default)',
                  borderRadius: '6px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '4px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {getStatusIcon(step.status)}
                    <span
                      style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}
                    >
                      {step.title}
                    </span>
                  </div>
                  <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>
                    {getStatusText(step.status)}
                  </span>
                </div>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginLeft: '20px' }}>
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Execution Terminal / Console logs */}
        <div
          style={{
            flex: 1.2,
            backgroundColor: 'var(--bg-surface-0)',
            border: '1px solid var(--border-default)',
            borderRadius: '8px',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '10px 12px',
              borderBottom: '1px solid var(--border-muted)',
              fontSize: '11px',
              fontWeight: 700,
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Live Shell Output
          </div>
          <div
            style={{
              flex: 1,
              backgroundColor: '#0c0d10',
              padding: '16px',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              color: '#94a3b8',
              overflowY: 'auto',
              lineHeight: '1.6',
            }}
          >
            <div style={{ color: 'var(--text-muted)' }}>[step-1] Scanning directory files...</div>
            <div style={{ color: '#10b981' }}>[step-1] Success! 4 files found.</div>
            <div style={{ color: 'var(--text-muted)', marginTop: '6px' }}>
              [step-2] Generating split pane classes...
            </div>
            <div style={{ color: '#10b981' }}>
              [step-2] Written to src/shell/layout/SplitView.tsx
            </div>
            <div style={{ color: 'var(--text-muted)', marginTop: '6px' }}>
              [step-3] Initializing shell providers...
            </div>
            <div style={{ color: '#10b981' }}>[step-3] Context bound.</div>
            <div style={{ color: '#3b82f6', marginTop: '6px' }}>[step-4] Running compile...</div>
            <div>$ tsc --noEmit</div>
            <div>Compiling typescript files...</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ color: 'var(--accent-primary)' }}>[step-4] building bundle</span>
              <span
                style={{
                  width: '6px',
                  height: '12px',
                  backgroundColor: 'var(--accent-primary)',
                  animation: 'blink 1s step-end infinite',
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Spin Animation Style */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes blink {
          50% { opacity: 0; }
        }
      `,
        }}
      />
    </div>
  )
}
export default SessionsWorkspace
