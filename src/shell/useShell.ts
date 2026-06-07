import { useContext } from 'react';
import { ShellContext } from './ShellProvider';
import type { ShellContextType } from './ShellProvider';

export const useShell = (): ShellContextType => {
  const context = useContext(ShellContext);
  if (context === undefined) {
    throw new Error('useShell must be used within a ShellProvider');
  }
  return context;
};
