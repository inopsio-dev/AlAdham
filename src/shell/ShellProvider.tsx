import React, { createContext, useState, useCallback } from 'react';

export type ActiveMode = 'home' | 'editor' | 'sessions';
export type SidebarTab = 'files' | 'sessions' | 'changes' | 'settings';
export type RightPanelTab = 'details' | 'memory' | 'logs';
export type BottomPanelTab = 'terminal' | 'run' | 'tests';

export interface ShellContextType {
  activeMode: ActiveMode;
  sidebarVisible: boolean;
  sidebarTab: SidebarTab;
  rightPanelVisible: boolean;
  rightPanelTab: RightPanelTab;
  bottomPanelVisible: boolean;
  bottomPanelTab: BottomPanelTab;
  
  sidebarWidth: number;
  rightPanelWidth: number;
  bottomPanelHeight: number;

  setMode: (mode: ActiveMode) => void;
  toggleSidebar: (visible?: boolean) => void;
  toggleRightPanel: (visible?: boolean) => void;
  toggleBottomPanel: (visible?: boolean) => void;
  
  setSidebarTab: (tab: SidebarTab) => void;
  setRightPanelTab: (tab: RightPanelTab) => void;
  setBottomPanelTab: (tab: BottomPanelTab) => void;

  resizeSidebar: (delta: number) => void;
  resizeRightPanel: (delta: number) => void;
  resizeBottomPanel: (delta: number) => void;
  resetLayout: () => void;
}

export const ShellContext = createContext<ShellContextType | undefined>(undefined);

// Constraints
const LIMITS = {
  sidebar: { min: 220, max: 420, default: 280 },
  rightPanel: { min: 260, max: 480, default: 320 },
  bottomPanel: { min: 160, max: 420, default: 240 },
};

export const ShellProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeMode, setActiveMode] = useState<ActiveMode>('home');
  
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [sidebarTab, setSidebarTabState] = useState<SidebarTab>('files');
  const [sidebarWidth, setSidebarWidth] = useState(LIMITS.sidebar.default);

  const [rightPanelVisible, setRightPanelVisible] = useState(false);
  const [rightPanelTab, setRightPanelTabState] = useState<RightPanelTab>('details');
  const [rightPanelWidth, setRightPanelWidth] = useState(LIMITS.rightPanel.default);

  const [bottomPanelVisible, setBottomPanelVisible] = useState(false);
  const [bottomPanelTab, setBottomPanelTabState] = useState<BottomPanelTab>('terminal');
  const [bottomPanelHeight, setBottomPanelHeight] = useState(LIMITS.bottomPanel.default);

  const setMode = useCallback((mode: ActiveMode) => {
    setActiveMode(mode);
  }, []);

  const toggleSidebar = useCallback((visible?: boolean) => {
    setSidebarVisible((prev) => (visible !== undefined ? visible : !prev));
  }, []);

  const toggleRightPanel = useCallback((visible?: boolean) => {
    setRightPanelVisible((prev) => (visible !== undefined ? visible : !prev));
  }, []);

  const toggleBottomPanel = useCallback((visible?: boolean) => {
    setBottomPanelVisible((prev) => (visible !== undefined ? visible : !prev));
  }, []);

  const setSidebarTab = useCallback((tab: SidebarTab) => {
    setSidebarTabState(tab);
    setSidebarVisible(true);
  }, []);

  const setRightPanelTab = useCallback((tab: RightPanelTab) => {
    setRightPanelTabState(tab);
    setRightPanelVisible(true);
  }, []);

  const setBottomPanelTab = useCallback((tab: BottomPanelTab) => {
    setBottomPanelTabState(tab);
    setBottomPanelVisible(true);
  }, []);

  const resizeSidebar = useCallback((delta: number) => {
    setSidebarWidth((prev) => {
      const next = prev + delta;
      return Math.max(LIMITS.sidebar.min, Math.min(LIMITS.sidebar.max, next));
    });
  }, []);

  const resizeRightPanel = useCallback((delta: number) => {
    setRightPanelWidth((prev) => {
      // delta comes from dragging, dragging left decreases, dragging right increases size if right panel is on the right,
      // so if we drag left (negative movementX) we want to INCREASE the width of the right panel,
      // and if we drag right (positive movementX) we want to DECREASE the width of the right panel.
      const next = prev - delta;
      return Math.max(LIMITS.rightPanel.min, Math.min(LIMITS.rightPanel.max, next));
    });
  }, []);

  const resizeBottomPanel = useCallback((delta: number) => {
    setBottomPanelHeight((prev) => {
      // Bottom panel is at the bottom. Dragging up (negative movementY) INCREASES its height.
      // Dragging down (positive movementY) DECREASES its height.
      const next = prev - delta;
      return Math.max(LIMITS.bottomPanel.min, Math.min(LIMITS.bottomPanel.max, next));
    });
  }, []);

  const resetLayout = useCallback(() => {
    setSidebarWidth(LIMITS.sidebar.default);
    setRightPanelWidth(LIMITS.rightPanel.default);
    setBottomPanelHeight(LIMITS.bottomPanel.default);
    setSidebarVisible(true);
    setRightPanelVisible(false);
    setBottomPanelVisible(false);
  }, []);

  return (
    <ShellContext.Provider
      value={{
        activeMode,
        sidebarVisible,
        sidebarTab,
        rightPanelVisible,
        rightPanelTab,
        bottomPanelVisible,
        bottomPanelTab,
        sidebarWidth,
        rightPanelWidth,
        bottomPanelHeight,
        setMode,
        toggleSidebar,
        toggleRightPanel,
        toggleBottomPanel,
        setSidebarTab,
        setRightPanelTab,
        setBottomPanelTab,
        resizeSidebar,
        resizeRightPanel,
        resizeBottomPanel,
        resetLayout,
      }}
    >
      {children}
    </ShellContext.Provider>
  );
};
