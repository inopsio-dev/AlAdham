import type React from 'react'
import { useShell } from '../useShell'
import EditorWorkspace from '../workspaces/EditorWorkspace'
import HomeWorkspace from '../workspaces/HomeWorkspace'
import SessionsWorkspace from '../workspaces/SessionsWorkspace'

export const WorkspaceSurface: React.FC = () => {
  const { activeMode } = useShell()

  switch (activeMode) {
    case 'home':
      return <HomeWorkspace />
    case 'editor':
      return <EditorWorkspace />
    case 'sessions':
      return <SessionsWorkspace />
    default:
      return <HomeWorkspace />
  }
}
export default WorkspaceSurface
