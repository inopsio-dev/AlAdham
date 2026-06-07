import React from 'react';

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  active?: boolean;
  tooltip?: string;
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  active = false,
  tooltip,
  className = '',
  ...props
}) => {
  return (
    <button
      className={`icon-button ${active ? 'active' : ''} ${className}`}
      title={tooltip}
      {...props}
    >
      {icon}
    </button>
  );
};
export default IconButton;
