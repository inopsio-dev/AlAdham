import type React from 'react'
import { useState } from 'react'
import EmptyState from '../components/EmptyState'

interface Tab {
  id: string
  name: string
  path: string
  content: string
}

const INITIAL_TABS: Tab[] = [
  {
    id: '1',
    name: 'AppFrame.tsx',
    path: 'src/shell/layout/AppFrame.tsx',
    content: `import React from 'react';
import { useShell } from '../useShell';
import TitleBar from '../components/TitleBar';
import StatusBar from '../components/StatusBar';

export const AppFrame: React.FC = () => {
  const { sidebarVisible, rightPanelVisible } = useShell();

  return (
    <div className="flex flex-col h-full w-full">
      <TitleBar />
      <div className="flex flex-1 relative">
        {/* Render resizable layout panels here */}
      </div>
      <StatusBar />
    </div>
  );
};`,
  },
  {
    id: '2',
    name: 'index.css',
    path: 'src/index.css',
    content: `:root {
  --bg-app: #0e0f12;
  --bg-surface-0: #121318;
  --bg-surface-1: #181a20;
  --border-muted: #1f232e;
  --accent-primary: #3b82f6;
}

body {
  font-family: var(--font-sans);
  background-color: var(--bg-app);
}`,
  },
]

export const EditorWorkspace: React.FC = () => {
  const [tabs, setTabs] = useState<Tab[]>(INITIAL_TABS)
  const [activeTabId, setActiveTabId] = useState<string>('1')

  const activeTab = tabs.find((t) => t.id === activeTabId)

  const closeTab = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const newTabs = tabs.filter((t) => t.id !== id)
    setTabs(newTabs)
    if (activeTabId === id && newTabs.length > 0) {
      setActiveTabId(newTabs[newTabs.length - 1].id)
    }
  }

  const renderCode = (code: string) => {
    // Basic mock regex syntax highlighter for display purposes
    return code.split('\n').map((line, index) => {
      const isImport = line.startsWith('import')
      const isComment =
        line.trim().startsWith('//') || line.trim().startsWith('/*') || line.trim().startsWith('*')

      let color = 'var(--text-primary)'
      if (isImport)
        color = '#93c5fd' // blue
      else if (isComment)
        color = 'var(--text-muted)' // gray
      else if (
        line.includes('const') ||
        line.includes('export') ||
        line.includes('return') ||
        line.includes('class')
      )
        color = '#f472b6' // pink-ish keyword

      return (
        <div key={index} style={{ display: 'flex', gap: '16px', lineHeight: '1.6' }}>
          <span
            style={{
              width: '24px',
              textAlign: 'right',
              color: 'var(--text-muted)',
              fontSize: '10px',
              fontFamily: 'var(--font-mono)',
              userSelect: 'none',
              display: 'inline-block',
            }}
          >
            {index + 1}
          </span>
          <span style={{ color, whiteSpace: 'pre', fontFamily: 'var(--font-mono)' }}>{line}</span>
        </div>
      )
    })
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
      {/* Tabs Strip */}
      {tabs.length > 0 && (
        <div
          style={{
            height: '35px',
            backgroundColor: 'var(--bg-surface-0)',
            borderBottom: '1px solid var(--border-muted)',
            display: 'flex',
            alignItems: 'center',
            overflowX: 'auto',
            flexShrink: 0,
          }}
        >
          {tabs.map((tab) => (
            <div
              key={tab.id}
              onClick={() => setActiveTabId(tab.id)}
              style={{
                height: '100%',
                padding: '0 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '11px',
                color: tab.id === activeTabId ? 'var(--text-primary)' : 'var(--text-secondary)',
                backgroundColor: tab.id === activeTabId ? 'var(--bg-surface-1)' : 'transparent',
                borderRight: '1px solid var(--border-muted)',
                cursor: 'pointer',
                borderTop: tab.id === activeTabId ? '1px solid var(--accent-primary)' : 'none',
                userSelect: 'none',
              }}
            >
              <span>{tab.name}</span>
              <span
                onClick={(e) => closeTab(tab.id, e)}
                style={{
                  color: 'var(--text-muted)',
                  fontSize: '10px',
                  fontWeight: 800,
                  borderRadius: '3px',
                  width: '12px',
                  height: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)'
                  e.currentTarget.style.color = 'var(--text-primary)'
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent'
                  e.currentTarget.style.color = 'var(--text-muted)'
                }}
              >
                ×
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Editor Main Content Area */}
      <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
        {tabs.length > 0 && activeTab ? (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Breadcrumbs */}
            <div
              style={{
                height: '24px',
                padding: '0 12px',
                display: 'flex',
                alignItems: 'center',
                fontSize: '10px',
                color: 'var(--text-muted)',
                backgroundColor: 'var(--bg-surface-1)',
                borderBottom: '1px solid var(--border-muted)',
                userSelect: 'none',
              }}
            >
              {activeTab.path.split('/').map((part, index, arr) => (
                <span key={index}>
                  {part}
                  {index < arr.length - 1 && <span style={{ margin: '0 4px' }}>&gt;</span>}
                </span>
              ))}
            </div>

            {/* Code editor pane */}
            <div
              style={{
                flex: 1,
                padding: '16px',
                overflowY: 'auto',
                backgroundColor: '#0d0e12', // Slightly darker editor background
                color: 'var(--text-primary)',
              }}
            >
              {renderCode(activeTab.content)}
            </div>
          </div>
        ) : (
          <EmptyState
            title="No file open"
            description="Select a file from the explorer sidebar to begin editing, or restore standard tabs."
            actionLabel="Restore Sample Tabs"
            onAction={() => {
              setTabs(INITIAL_TABS)
              setActiveTabId('1')
            }}
            icon={
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M21 9H3" />
                <path d="M21 15H3" />
                <path d="M12 3v18" />
              </svg>
            }
          />
        )}
      </div>
    </div>
  )
}
export default EditorWorkspace
