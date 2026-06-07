import type React from 'react'
import { useState } from 'react'

export const HomeWorkspace: React.FC = () => {
  const [prompt, setPrompt] = useState('')
  const [selectedModel, setSelectedModel] = useState('gemini-3.5-flash')

  const handleStartTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim()) return
    alert(`Task started with model: ${selectedModel}\nPrompt: ${prompt}`)
    setPrompt('')
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        backgroundColor: 'var(--bg-surface-1)',
        height: '100%',
        overflowY: 'auto',
        padding: '40px 24px',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          maxWidth: '640px',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: '32px',
        }}
      >
        {/* Welcome Section */}
        <div>
          <h1
            style={{
              fontSize: '22px',
              fontWeight: 700,
              color: 'var(--text-primary)',
              marginBottom: '6px',
            }}
          >
            Welcome to Al Adham
          </h1>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Start a new autonomous software development session or switch workspaces.
          </p>
        </div>

        {/* Workspace Project Selector Placeholder */}
        <div
          style={{
            backgroundColor: 'var(--bg-surface-0)',
            border: '1px solid var(--border-default)',
            borderRadius: '8px',
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '6px',
                backgroundColor: 'var(--bg-surface-2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid var(--border-muted)',
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--text-secondary)"
                strokeWidth="2"
              >
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                al-adham
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                /Users/ilyassmotya/03.lab/al-adham
              </div>
            </div>
          </div>
          <button
            style={{
              backgroundColor: 'var(--bg-surface-2)',
              border: '1px solid var(--border-default)',
              color: 'var(--text-secondary)',
              fontSize: '11px',
              padding: '6px 12px',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
            onClick={() => alert('Select folder dialog placeholder')}
          >
            Switch Project
          </button>
        </div>

        {/* Primary Composer / Quick Action Block */}
        <form
          onSubmit={handleStartTask}
          style={{
            backgroundColor: 'var(--bg-surface-0)',
            border: '1px solid var(--border-default)',
            borderRadius: '8px',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              NEW AGENT SESSION
            </span>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              style={{
                backgroundColor: 'var(--bg-surface-1)',
                border: '1px solid var(--border-default)',
                color: 'var(--text-secondary)',
                borderRadius: '4px',
                padding: '4px 8px',
                fontSize: '11px',
                cursor: 'pointer',
              }}
            >
              <option value="gemini-3.5-flash">Gemini 3.5 Flash (Medium)</option>
              <option value="gemini-3.1-pro">Gemini 3.1 Pro (Low)</option>
            </select>
          </div>

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe a coding task for the agent (e.g., 'Add a resizable split screen demo' or 'Build a todo-list React component')..."
            rows={4}
            style={{
              width: '100%',
              backgroundColor: 'var(--bg-surface-1)',
              border: '1px solid var(--border-default)',
              borderRadius: '6px',
              color: 'var(--text-primary)',
              padding: '12px',
              fontSize: '12px',
              resize: 'none',
              fontFamily: 'var(--font-sans)',
            }}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="submit"
              disabled={!prompt.trim()}
              style={{
                backgroundColor: prompt.trim() ? 'var(--accent-primary)' : 'var(--bg-surface-2)',
                border: '1px solid var(--border-default)',
                color: prompt.trim() ? '#ffffff' : 'var(--text-muted)',
                fontSize: '12px',
                fontWeight: 600,
                padding: '8px 16px',
                borderRadius: '4px',
                cursor: prompt.trim() ? 'pointer' : 'not-allowed',
                transition: 'background-color 0.15s ease',
              }}
            >
              Start Session
            </button>
          </div>
        </form>

        {/* Recent Sessions */}
        <div>
          <h2
            style={{
              fontSize: '13px',
              fontWeight: 600,
              color: 'var(--text-primary)',
              marginBottom: '12px',
            }}
          >
            Recent Sessions
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div
              style={{
                padding: '12px',
                backgroundColor: 'var(--bg-surface-0)',
                border: '1px solid var(--border-default)',
                borderRadius: '6px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                cursor: 'pointer',
              }}
              onClick={() => alert('Open session #1')}
            >
              <div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Refactor Auth API
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Model: Gemini 3.5 Flash • 5 minutes ago
                </div>
              </div>
              <span style={{ fontSize: '11px', color: '#60a5fa', fontWeight: 600 }}>Active</span>
            </div>

            <div
              style={{
                padding: '12px',
                backgroundColor: 'var(--bg-surface-0)',
                border: '1px solid var(--border-default)',
                borderRadius: '6px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                cursor: 'pointer',
              }}
              onClick={() => alert('Open session #2')}
            >
              <div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Setup Tauri IPC Bridge
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Model: Gemini 3.1 Pro • 1 hour ago
                </div>
              </div>
              <span style={{ fontSize: '11px', color: '#34d399', fontWeight: 600 }}>Completed</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
export default HomeWorkspace
