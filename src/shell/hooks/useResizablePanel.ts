import { useCallback, useState } from 'react'

interface UseResizablePanelProps {
  orientation: 'horizontal' | 'vertical'
  onResize: (delta: number) => void
}

export const useResizablePanel = ({ orientation, onResize }: UseResizablePanelProps) => {
  const [isDragging, setIsDragging] = useState(false)

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      // Only drag on left click (button 0)
      if (e.button !== 0) return

      e.preventDefault()
      setIsDragging(true)

      // Style body to lock cursor and disable text selection
      document.body.style.cursor = orientation === 'horizontal' ? 'col-resize' : 'row-resize'
      document.body.style.userSelect = 'none'
      document.body.style.webkitUserSelect = 'none'

      const handlePointerMove = (moveEvent: PointerEvent) => {
        if (orientation === 'horizontal') {
          onResize(moveEvent.movementX)
        } else {
          onResize(moveEvent.movementY)
        }
      }

      const handlePointerUp = () => {
        setIsDragging(false)
        document.body.style.cursor = ''
        document.body.style.userSelect = ''
        document.body.style.webkitUserSelect = ''

        window.removeEventListener('pointermove', handlePointerMove)
        window.removeEventListener('pointerup', handlePointerUp)
      }

      window.addEventListener('pointermove', handlePointerMove)
      window.addEventListener('pointerup', handlePointerUp)
    },
    [orientation, onResize]
  )

  return {
    isDragging,
    handlePointerDown,
  }
}
