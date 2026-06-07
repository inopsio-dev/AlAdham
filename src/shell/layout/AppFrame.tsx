import React from 'react';
import { useShell } from '../useShell';
import TitleBar from '../components/TitleBar';
import ActivityRail from '../components/ActivityRail';
import PrimarySidebar from '../components/PrimarySidebar';
import RightContextPanel from '../components/RightContextPanel';
import BottomPanel from '../components/BottomPanel';
import StatusBar from '../components/StatusBar';
import WorkspaceSurface from './WorkspaceSurface';
import { SplitView } from './SplitView';
import { ResizableHandle } from './ResizableHandle';

export const AppFrame: React.FC = () => {
  const {
    sidebarVisible,
    rightPanelVisible,
    bottomPanelVisible,
    resizeSidebar,
    resizeRightPanel,
    resizeBottomPanel,
  } = useShell();

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        width: '100vw',
        backgroundColor: 'var(--bg-app)',
        color: 'var(--text-primary)',
        overflow: 'hidden',
      }}
    >
      {/* Top TitleBar */}
      <TitleBar />

      {/* Main Workspace Row */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', position: 'relative' }}>
        {/* Leftmost Activity Rail */}
        <ActivityRail />

        {/* Horizontal SplitView for Sidebar, Main Workspace, and Inspector */}
        <SplitView direction="horizontal">
          {/* Collapsible Primary Sidebar */}
          {sidebarVisible && (
            <>
              <PrimarySidebar />
              <ResizableHandle orientation="horizontal" onResize={resizeSidebar} />
            </>
          )}

          {/* Central Pane (Main Workspace & Bottom Panel) */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              flex: 1,
              height: '100%',
              overflow: 'hidden',
              backgroundColor: 'var(--bg-app)',
            }}
          >
            {/* Main Surface */}
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <WorkspaceSurface />
            </div>

            {/* Collapsible Bottom Panel */}
            {bottomPanelVisible && (
              <>
                <ResizableHandle orientation="vertical" onResize={resizeBottomPanel} />
                <BottomPanel />
              </>
            )}
          </div>

          {/* Collapsible Right inspector panel */}
          {rightPanelVisible && (
            <>
              <ResizableHandle orientation="horizontal" onResize={resizeRightPanel} />
              <RightContextPanel />
            </>
          )}
        </SplitView>
      </div>

      {/* Bottom StatusBar */}
      <StatusBar />
    </div>
  );
};
export default AppFrame;
