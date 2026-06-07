import { useShell } from '../useShell'

type Panel = 'sidebar' | 'bottom' | 'right'

interface LayoutToggleProps {
  panel: Panel
  className?: string
}

const LABELS: Record<Panel, string> = {
  sidebar: 'Toggle primary sidebar',
  bottom: 'Toggle bottom panel',
  right: 'Toggle right context panel',
}

const TOOLTIPS: Record<Panel, string> = {
  sidebar: 'Primary Sidebar',
  bottom: 'Bottom Panel',
  right: 'Right Context Panel',
}

const ICON: Record<Panel, React.ReactNode> = {
  sidebar: (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <title>Sidebar</title>
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M9 3v18" />
    </svg>
  ),
  bottom: (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <title>Bottom Panel</title>
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M3 15h18" />
    </svg>
  ),
  right: (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <title>Right Panel</title>
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M15 3v18" />
    </svg>
  ),
}

/**
 * Right-zone layout toggle. Reads panel visibility from ShellProvider
 * and toggles it on click. Active state is bound to the panel's
 * current visibility.
 */
export const LayoutToggle: React.FC<LayoutToggleProps> = ({ panel, className = '' }) => {
  const shell = useShell()
  const active =
    panel === 'sidebar'
      ? shell.sidebarVisible
      : panel === 'bottom'
        ? shell.bottomPanelVisible
        : shell.rightPanelVisible
  const onToggle = () => {
    if (panel === 'sidebar') shell.toggleSidebar()
    else if (panel === 'bottom') shell.toggleBottomPanel()
    else shell.toggleRightPanel()
  }

  return (
    <button
      type="button"
      className={`layout-toggle ${active ? 'active' : ''} ${className}`.trim()}
      onClick={onToggle}
      aria-label={LABELS[panel]}
      aria-pressed={active}
      title={TOOLTIPS[panel]}
    >
      {ICON[panel]}
    </button>
  )
}

export default LayoutToggle
