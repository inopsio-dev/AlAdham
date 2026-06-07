import type React from 'react'
import { AccountAvatar } from './AccountAvatar'
import { BranchPicker } from './BranchPicker'
import { CommandPaletteButton } from './CommandPaletteButton'
import { DiagnosticsChip } from './DiagnosticsChip'
import { LayoutToggle } from './LayoutToggle'
import { LogoMark } from './LogoMark'
import { NotificationsBell } from './NotificationsBell'
import { ProjectPicker } from './ProjectPicker'

/**
 * v1 TitleBar layout. Three zones:
 *
 *   LEFT   |  traffic-light spacer  +  LogoMark  +  ProjectPicker  +  BranchPicker
 *   CENTER |  CommandPaletteButton (pinned, 280px wide)
 *   RIGHT  |  DiagnosticsChip  ·  NotificationsBell  ·
 *            LayoutToggle(sidebar)  ·  LayoutToggle(bottom)  ·  LayoutToggle(right)  ·
 *            AccountAvatar (rightmost)
 *
 * The header is the Tauri drag region. All interactive children
 * opt out via .titlebar-{left,center,right} (-webkit-app-region:
 * no-drag). The header is a <header> per the design spec, not a
 * <div>.
 */
export const TitleBar: React.FC = () => {
  return (
    <header data-tauri-drag-region className="titlebar">
      <div className="titlebar-left">
        <div className="titlebar-traffic-spacer" aria-hidden="true" />
        <LogoMark />
        <ProjectPicker />
        <BranchPicker />
      </div>

      <div className="titlebar-center">
        <CommandPaletteButton />
      </div>

      <div className="titlebar-right">
        <DiagnosticsChip count={0} />
        <NotificationsBell count={0} />
        <div className="titlebar-divider" aria-hidden="true" />
        <LayoutToggle panel="sidebar" />
        <LayoutToggle panel="bottom" />
        <LayoutToggle panel="right" />
        <div className="titlebar-divider" aria-hidden="true" />
        <AccountAvatar />
      </div>
    </header>
  )
}

export default TitleBar
