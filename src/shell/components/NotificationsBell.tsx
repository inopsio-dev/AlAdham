interface NotificationsBellProps {
  /** Number of unread notifications. */
  count?: number
  className?: string
}

/**
 * Right-zone notifications bell. v1 is a non-interactive display.
 * Becomes a popover trigger in a follow-up.
 */
export const NotificationsBell: React.FC<NotificationsBellProps> = ({
  count = 0,
  className = '',
}) => {
  return (
    <button
      type="button"
      className={`notifications-bell ${className}`.trim()}
      aria-label={`${count} notifications`}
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
        <title>Notifications</title>
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </svg>
      {count > 0 && <span className="notifications-bell__dot" aria-hidden="true" />}
    </button>
  )
}

export default NotificationsBell
