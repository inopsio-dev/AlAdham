interface DiagnosticsChipProps {
  /** Number of diagnostic items (errors, warnings, etc.). */
  count?: number
  className?: string
}

/**
 * Right-zone diagnostics chip. v1 is a non-interactive display;
 * the diagnostics panel will read from the same store when it
 * lands. The chip is a button (not a div) so it can become a
 * popover trigger in a follow-up without an a11y rework.
 */
export const DiagnosticsChip: React.FC<DiagnosticsChipProps> = ({ count = 0, className = '' }) => {
  return (
    <button
      type="button"
      className={`diagnostics-chip ${className}`.trim()}
      aria-label={`${count} diagnostics`}
      disabled={count === 0}
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <title>Diagnostics</title>
        <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
      </svg>
      <span className="diagnostics-chip__count">{count}</span>
    </button>
  )
}

export default DiagnosticsChip
