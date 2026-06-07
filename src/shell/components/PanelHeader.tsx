import React from 'react';

interface PanelHeaderProps {
  title: string;
  children?: React.ReactNode;
}

export const PanelHeader: React.FC<PanelHeaderProps> = ({ title, children }) => {
  return (
    <div className="panel-header">
      <span>{title}</span>
      {children && (
        <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
          {children}
        </div>
      )}
    </div>
  );
};
export default PanelHeader;
