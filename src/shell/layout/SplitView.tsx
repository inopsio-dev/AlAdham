import React from 'react';

interface SplitViewProps {
  direction: 'horizontal' | 'vertical';
  children: React.ReactNode;
  className?: string;
}

export const SplitView: React.FC<SplitViewProps> = ({ direction, children, className = '' }) => {
  const style: React.CSSProperties = {
    display: 'flex',
    flexDirection: direction === 'horizontal' ? 'row' : 'column',
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  };

  return (
    <div style={style} className={`split-view ${direction} ${className}`}>
      {children}
    </div>
  );
};
