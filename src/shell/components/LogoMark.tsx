interface LogoMarkProps {
  size?: number
  className?: string
}

/**
 * Al Adham mark. A 16px lozenge with a blue iris dot, on-brand
 * with the "black horse with blue eyes" meaning. Decorative; the
 * adjacent project picker carries the project name. Marked
 * aria-hidden by default; pass aria-label explicitly if used
 * without adjacent text.
 */
export const LogoMark: React.FC<LogoMarkProps> = ({ size = 16, className = '' }) => {
  return (
    <svg
      className={`logo-mark ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      role="img"
      aria-label="Al Adham"
    >
      <title>Al Adham</title>
      <rect x="1" y="1" width="14" height="14" rx="3" fill="#0b0b0b" />
      <circle cx="8" cy="8" r="3" fill="#1e6cff" />
      <circle cx="8" cy="8" r="0.9" fill="#0b0b0b" />
    </svg>
  )
}

export default LogoMark
