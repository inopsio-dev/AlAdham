import type { BottomPanelTab } from '../ShellProvider'
import { useShell } from '../useShell'
import IconButton from './IconButton'
import PanelHeader from './PanelHeader'

export const BottomPanel: React.FC = () => {
  const { bottomPanelTab, bottomPanelHeight, toggleBottomPanel, setBottomPanelTab } = useShell()

  const renderTerminal = () => {
    return (
      <div
        style={{
          padding: '12px',
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          color: '#34d399', // green tint terminal
          backgroundColor: '#0c0d10',
          height: '100%',
          overflowY: 'auto',
          lineHeight: '1.5',
        }}
      >
        <div>ilyass@al-adham:~/03.lab/al-adham$ pnpm tauri dev</div>
        <div style={{ color: 'var(--text-secondary)' }}>
          &gt; al-adham@0.0.0 tauri /Users/ilyassmotya/03.lab/al-adham
          <br />
          &gt; tauri dev
          <br />
          <br />
          [Tauri] Running beforeDevCommand `pnpm run dev`...
          <br />
          [Vite] dev server running at http://localhost:5173/
          <br />
          [Tauri] Webview window launched successfully.
          <br />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '6px' }}>
          <span>ilyass@al-adham:~/03.lab/al-adham$</span>
          <span
            style={{
              width: '6px',
              height: '12px',
              backgroundColor: '#34d399',
              animation: 'blink 1s step-end infinite',
            }}
          />
        </div>
        <style
          dangerouslySetInnerHTML={{
            __html: `
          @keyframes blink {
            50% { opacity: 0; }
          }
        `,
          }}
        />
      </div>
    )
  }

  const renderRun = () => {
    return (
      <div
        style={{
          padding: '12px',
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          color: 'var(--text-secondary)',
          height: '100%',
          overflowY: 'auto',
        }}
      >
        <div style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '4px' }}>
          Build Runner active:
        </div>
        <div>[18:25:10] tsc -b --watch (listening for file changes)</div>
        <div style={{ color: '#10b981' }}>
          [18:25:14] Found 0 errors. Watching for file changes.
        </div>
      </div>
    )
  }

  const renderTests = () => {
    return (
      <div style={{ padding: '12px', fontSize: '11px', height: '100%', overflowY: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <span style={{ color: '#10b981', fontWeight: 600 }}>✓ PASS</span>
          <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
            src/shell/ShellProvider.test.tsx
          </span>
          <span style={{ color: 'var(--text-muted)' }}>(0.42s)</span>
        </div>
        <div
          style={{
            marginLeft: '12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
            color: 'var(--text-secondary)',
          }}
        >
          <div>✓ Provider sets default activeMode to 'home'</div>
          <div>✓ toggleSidebar collapses and restores width correctly</div>
          <div>✓ resizeSidebar clamps width within bounds</div>
        </div>
        <div
          style={{
            marginTop: '12px',
            borderTop: '1px solid var(--border-muted)',
            paddingTop: '8px',
            color: 'var(--text-muted)',
          }}
        >
          Test Suites: <span style={{ color: '#10b981', fontWeight: 600 }}>1 passed</span>, 1 total
          <br />
          Tests: <span style={{ color: '#10b981', fontWeight: 600 }}>3 passed</span>, 3 total
          <br />
          Time: 1.12s
        </div>
      </div>
    )
  }

  const titles: Record<BottomPanelTab, string> = {
    terminal: 'Terminal',
    run: 'Build Output',
    tests: 'Tests',
  }

  const contentRenderers: Record<BottomPanelTab, () => React.ReactNode> = {
    terminal: renderTerminal,
    run: renderRun,
    tests: renderTests,
  }

  return (
    <div
      style={{
        height: `${bottomPanelHeight}px`,
        backgroundColor: 'var(--bg-surface-0)',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        overflow: 'hidden',
        borderTop: '1px solid var(--border-muted)',
      }}
    >
      <PanelHeader title={titles[bottomPanelTab]}>
        <div style={{ display: 'flex', gap: '2px', marginRight: '6px' }}>
          <IconButton
            active={bottomPanelTab === 'terminal'}
            onClick={() => setBottomPanelTab('terminal')}
            tooltip="Terminal"
            icon={
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <polyline points="4 17 10 11 4 5" />
                <line x1="12" y1="19" x2="20" y2="19" />
              </svg>
            }
          />
          <IconButton
            active={bottomPanelTab === 'run'}
            onClick={() => setBottomPanelTab('run')}
            tooltip="Build Task"
            icon={
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            }
          />
          <IconButton
            active={bottomPanelTab === 'tests'}
            onClick={() => setBottomPanelTab('tests')}
            tooltip="Test Runner"
            icon={
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <polyline points="9 11 12 14 22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            }
          />
        </div>
        <IconButton
          tooltip="Collapse Terminal Panel"
          onClick={() => toggleBottomPanel(false)}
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

      <div style={{ flex: 1, overflowY: 'hidden' }}>{contentRenderers[bottomPanelTab]()}</div>
    </div>
  )
}
export default BottomPanel
