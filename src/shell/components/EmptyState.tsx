import React from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  icon,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        padding: '24px',
        textAlign: 'center',
        color: 'var(--text-secondary)',
      }}
    >
      {icon && (
        <div style={{ marginBottom: '12px', color: 'var(--text-muted)' }}>
          {icon}
        </div>
      )}
      <h3
        style={{
          fontSize: '13px',
          fontWeight: 600,
          color: 'var(--text-primary)',
          marginBottom: '6px',
        }}
      >
        {title}
      </h3>
      <p
        style={{
          fontSize: '11px',
          color: 'var(--text-muted)',
          maxWidth: '240px',
          lineHeight: '1.4',
          marginBottom: actionLabel ? '12px' : '0',
        }}
      >
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          style={{
            background: 'var(--bg-surface-2)',
            border: '1px solid var(--border-default)',
            color: 'var(--text-primary)',
            fontSize: '11px',
            fontWeight: 500,
            padding: '6px 12px',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--bg-active)';
            e.currentTarget.style.borderColor = 'var(--border-focus)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--bg-surface-2)';
            e.currentTarget.style.borderColor = 'var(--border-default)';
          }}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
export default EmptyState;
