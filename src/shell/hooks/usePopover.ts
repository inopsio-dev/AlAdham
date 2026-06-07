import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'

interface UsePopoverOptions {
  /** id of the popover content element; used for aria-controls */
  contentId: string
  /** Close on outside pointerdown. Default true. */
  closeOnOutside?: boolean
  /** Close on Escape. Default true. */
  closeOnEscape?: boolean
}

export interface PopoverBindings {
  open: boolean
  setOpen: (next: boolean) => void
  toggle: () => void
  /** Spread onto the trigger element. */
  triggerProps: {
    'aria-haspopup': 'menu'
    'aria-expanded': boolean
    'aria-controls': string
    onClick: () => void
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => void
  }
  /** Spread onto the popover content element. */
  contentProps: {
    id: string
    role: 'menu'
    tabIndex: number
    ref: React.RefObject<HTMLDivElement | null>
    onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void
  }
}

/**
 * Headless popover state and a11y wiring.
 *
 * Responsibilities:
 *  - open/close state
 *  - click-outside to close
 *  - Escape to close
 *  - aria-haspopup, aria-expanded, aria-controls
 *  - exposes a content ref so callers can focus / measure
 *
 * Non-responsibilities:
 *  - positioning (caller decides how to anchor the content; use the
 *    <Popover> component below, which positions via a portal-friendly
 *    fixed-position layer).
 *  - focus-trap. We send focus to the content on open; we do not trap
 *    it. Add a focus trap in a follow-up if a screen-reader audit
 *    shows it is needed.
 */
export function usePopover(options: UsePopoverOptions): PopoverBindings {
  const { contentId, closeOnOutside = true, closeOnEscape = true } = options
  const [open, setOpen] = useState(false)
  const contentRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLElement | null>(null)

  const setOpenSafe = useCallback((next: boolean) => {
    setOpen(next)
  }, [])

  const toggle = useCallback(() => {
    setOpen((prev) => !prev)
  }, [])

  useEffect(() => {
    if (!open || !closeOnOutside) return
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null
      if (!target) return
      if (contentRef.current?.contains(target)) return
      if (triggerRef.current?.contains(target)) return
      setOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [open, closeOnOutside])

  useEffect(() => {
    if (!open) return
    // Move focus into the content so keyboard users can navigate.
    contentRef.current?.focus()
  }, [open])

  const handleTriggerKeyDown = useCallback(
    (e: KeyboardEvent<HTMLElement>) => {
      if (closeOnEscape && e.key === 'Escape' && open) {
        e.stopPropagation()
        setOpen(false)
        triggerRef.current?.focus()
      }
    },
    [open, closeOnEscape]
  )

  const handleContentKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (closeOnEscape && e.key === 'Escape') {
        e.stopPropagation()
        setOpen(false)
        triggerRef.current?.focus()
      }
    },
    [closeOnEscape]
  )

  return {
    open,
    setOpen: setOpenSafe,
    toggle,
    triggerProps: {
      'aria-haspopup': 'menu',
      'aria-expanded': open,
      'aria-controls': contentId,
      onClick: () => {
        // Track the trigger so outside-click can ignore it.
        triggerRef.current = (document.activeElement as HTMLElement) ?? null
        toggle()
      },
      onKeyDown: handleTriggerKeyDown,
    },
    contentProps: {
      id: contentId,
      role: 'menu',
      tabIndex: -1,
      ref: contentRef,
      onKeyDown: handleContentKeyDown,
    },
  }
}

/**
 * Anchor a popover surface below (or above) a trigger by measuring
 * the trigger's bounding rect and applying fixed-position coordinates.
 *
 * Why we don't use Popper / Floating UI:
 *  - The TitleBar pickers anchor to a single trigger and never move.
 *  - The fixed-position pattern escapes any overflow:hidden parent.
 *  - It is zero dependencies.
 */
export function useAnchorStyle(
  triggerRef: React.RefObject<HTMLElement | null>,
  open: boolean,
  align: 'below-start' | 'below-end' | 'above-start' | 'above-end' = 'below-start'
): CSSProperties {
  const [style, setStyle] = useState<CSSProperties>({ visibility: 'hidden' })

  useEffect(() => {
    if (!open) return
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const offset = 6
    const next: CSSProperties = { position: 'fixed', zIndex: 100 }
    if (align.startsWith('below')) {
      next.top = rect.bottom + offset
    } else {
      next.bottom = window.innerHeight - rect.top + offset
    }
    if (align.endsWith('start')) {
      next.left = rect.left
    } else {
      next.left = rect.right
    }
    next.visibility = 'visible'
    setStyle(next)
  }, [open, align, triggerRef])

  return style
}

/**
 * Stable id for aria-controls wiring. Use with usePopover.
 */
export function usePopoverId(prefix = 'popover'): string {
  const reactId = useId()
  return `${prefix}-${reactId.replace(/:/g, '')}`
}
