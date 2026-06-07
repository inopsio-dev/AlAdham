import type { CSSProperties, ReactNode } from 'react'
import type { PopoverBindings } from '../hooks/usePopover'

interface PopoverProps {
  open: boolean
  /** The content to render when open. */
  children: ReactNode
  /** className to merge onto the popover surface. */
  className?: string
  /** inline style override for the surface. */
  style?: CSSProperties
  /** id, role, tabIndex, ref, onKeyDown from usePopover.contentProps */
  contentProps: PopoverBindings['contentProps']
  /** position style from useAnchorStyle */
  anchorStyle: CSSProperties
}

/**
 * Floating popover surface.
 *
 * Renders nothing when closed. Renders the surface as a
 * fixed-positioned layer when open. The caller passes the spread
 * contentProps from usePopover() so aria-controls and focus
 * management line up.
 *
 * The fixed-position layer escapes any overflow:hidden parent, which
 * a position:absolute popover cannot.
 */
export function Popover({
  open,
  children,
  className = '',
  style,
  contentProps,
  anchorStyle,
}: PopoverProps) {
  if (!open) return null
  const merged = { ...anchorStyle, ...style }
  return (
    <div {...contentProps} className={`popover ${className}`.trim()} style={merged}>
      {children}
    </div>
  )
}
