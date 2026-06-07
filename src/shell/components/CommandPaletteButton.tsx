interface CommandPaletteButtonProps {
  /** Click handler. Default is a no-op (command palette is a
   *  separate feature; for v1 the pill is a placeholder). */
  onClick?: () => void
  /** Keyboard shortcut label rendered as a kbd inside the pill. */
  shortcut?: string
  className?: string
}

/**
 * Center-zone command palette pill. Opens the global command
 * palette. v1 stub: click is a no-op so the visual lands first;
 * the command palette itself is a separate feature.
 */
export const CommandPaletteButton: React.FC<CommandPaletteButtonProps> = ({
  onClick,
  shortcut = '⌘K',
  className = '',
}) => {
  const handleClick = onClick ?? (() => {})

  return (
    <button
      type="button"
      className={`command-palette-button ${className}`.trim()}
      onClick={handleClick}
      aria-label="Open command palette"
    >
      <svg
        className="command-palette-button__icon"
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <title>Search</title>
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      <span className="command-palette-button__label">Search or run commands</span>
      <kbd className="command-palette-button__shortcut">{shortcut}</kbd>
    </button>
  )
}

export default CommandPaletteButton
