import { useRef } from 'react'
import { useAnchorStyle, usePopover, usePopoverId } from '../hooks/usePopover'
import { Popover } from './Popover'

export interface AccountInfo {
  name: string
  email: string
  plan: 'free' | 'go'
}

interface AccountAvatarProps {
  /** Account info shown in the popover. v1 default is a placeholder
   *  until Auth0 is wired. */
  account?: AccountInfo
  /** Click handler for the "Sign out" item. */
  onSignOut?: () => void
  /** Click handler for the "Settings" item. */
  onOpenSettings?: () => void
  /** Click handler for the "Keyboard shortcuts" item. */
  onOpenShortcuts?: () => void
  /** Click handler for the "Upgrade to Go" CTA. */
  onUpgrade?: () => void
}

const DEFAULT_ACCOUNT: AccountInfo = {
  name: 'Not signed in',
  email: '',
  plan: 'free',
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) {
    const p = parts[0]
    return (p?.[0] ?? '?').toUpperCase()
  }
  const first = parts[0]?.[0] ?? ''
  const last = parts[parts.length - 1]?.[0] ?? ''
  return `${first}${last}`.toUpperCase()
}

/**
 * Account avatar and popover menu. The trigger is a 24x24 circle
 * showing the user's initials. Clicking opens a popover with the
 * account info, a plan badge + upgrade CTA, and a list of items
 * (Settings, Keyboard shortcuts, Sign out).
 *
 * v1: All actions are no-op unless the caller wires handlers.
 * Auth0 wiring lives in a separate task; this component accepts
 * the resolved account via props.
 */
export const AccountAvatar: React.FC<AccountAvatarProps> = ({
  account = DEFAULT_ACCOUNT,
  onSignOut,
  onOpenSettings,
  onOpenShortcuts,
  onUpgrade,
}) => {
  const popoverId = usePopoverId('account-menu')
  const { open, setOpen, triggerProps, contentProps } = usePopover({ contentId: popoverId })
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const anchorStyle = useAnchorStyle(triggerRef, open, 'below-end')

  const initials = initialsOf(account.name)

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="account-avatar"
        aria-label={`Account menu for ${account.name}`}
        {...triggerProps}
      >
        <span className="account-avatar__initials" aria-hidden="true">
          {initials}
        </span>
      </button>
      <Popover
        open={open}
        contentProps={contentProps}
        anchorStyle={anchorStyle}
        className="account-menu"
      >
        <div className="account-menu__identity">
          <div className="account-menu__name">{account.name}</div>
          {account.email && <div className="account-menu__email">{account.email}</div>}
        </div>
        <div className="account-menu__divider" />
        <div className="account-menu__plan">
          <span className="account-menu__plan-label">
            {account.plan === 'go' ? 'Go plan' : 'Free plan'}
          </span>
          {account.plan === 'free' && (
            <button
              type="button"
              className="account-menu__upgrade"
              onClick={() => {
                onUpgrade?.()
                setOpen(false)
              }}
            >
              <span aria-hidden="true">⚡</span> Upgrade to Go
            </button>
          )}
        </div>
        <div className="account-menu__divider" />
        <button
          type="button"
          className="account-menu__item"
          onClick={() => {
            onOpenSettings?.()
            setOpen(false)
          }}
        >
          <span className="account-menu__item-icon" aria-hidden="true">
            ⚙
          </span>
          Settings
        </button>
        <button
          type="button"
          className="account-menu__item"
          onClick={() => {
            onOpenShortcuts?.()
            setOpen(false)
          }}
        >
          <span className="account-menu__item-icon" aria-hidden="true">
            ✱
          </span>
          Keyboard shortcuts
        </button>
        <div className="account-menu__divider" />
        <button
          type="button"
          className="account-menu__item account-menu__item--danger"
          onClick={() => {
            onSignOut?.()
            setOpen(false)
          }}
        >
          <span className="account-menu__item-icon" aria-hidden="true">
            ⎋
          </span>
          Sign out
        </button>
      </Popover>
    </>
  )
}

export default AccountAvatar
