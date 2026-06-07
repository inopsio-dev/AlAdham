import React from 'react';
import { useResizablePanel } from '../hooks/useResizablePanel';

interface ResizableHandleProps {
  orientation: 'horizontal' | 'vertical';
  onResize: (delta: number) => void;
}

export const ResizableHandle: React.FC<ResizableHandleProps> = ({ orientation, onResize }) => {
  const { isDragging, handlePointerDown } = useResizablePanel({ orientation, onResize });

  return (
    <div
      onPointerDown={handlePointerDown}
      className={`resizable-handle ${orientation} ${isDragging ? 'dragging' : ''}`}
    />
  );
};
