# Feature Spec: Adham Settings — Account & Identity

**Document type:** Feature Specification  
**Feature ID:** FEAT-004  
**Status:** Draft  
**Phase:** 1 (Free Forever mode) → Phase 2 (Signed-in plans)  
**Surface:** `settings/account`  
**Feeds into:** `services/orchestrator/services/identity.py`, `apps/desktop/src-tauri/commands/keychain.rs`, `apps/desktop/src/stores/session.store.ts`, `packages/shared-types/src/identity.ts`, `packages/ipc-types/src/commands/keychain.ts`  
**Depends on:** FEAT-026 API Key Manager (Phase 1), `12-auth-subscriptions-and-plans.md`, `tech-stack-decision.md` §7 Secret Storage  
**Brand:** Al Adham — referred to in-product as **Adham**

---

## 1. Design Decision: Free Forever With No Account Required

This spec introduces a **first-class Free Forever mode** that is not present in the source document (`12-auth-subscriptions-and-plans.md`). That document assumes all users must sign in and hold a plan tier. **This decision overrides that assumption.**

### Rationale

Adham is a desktop-native AI platform. A meaningful segment of users want to run a capable local assistant using their **own API key** (Anthropic or compatible) without creating an account, accepting a cloud identity, or being tracked by a subscription system. Forcing account creation for this use case creates unnecessary friction and positions Adham as a cloud-dependent product rather than a genuinely local one.

The **Free Forever plan** solves this by establishing a stable, named, non-degraded operating mode:

- The user installs Adham and is immediately in Free Forever mode
- They provide their own API key via FEAT-026 API Key Manager
- The entitlement service resolves their identity as `mode: "local"`, `plan: "free_forever"`
- No email, no password, no OAuth, no server-side session
- All features available in Free Forever are available indefinitely — no time limit, no trial period, no expiry warning

The account sign-in flow is **additive** — it unlocks cloud-backed features (Adham-hosted quota, Cowork sync, team seats) but is never required for the core assistant experience.

### Architecture Consequence

The identity model must support **two distinct identity contexts**, not one:

| Context | Label | Identity source | Session storage |
|---|---|---|---|
| `local` | Free Forever | None — user is anonymous to Adham servers | No session token — API key in OS keychain only |
| `cloud` | Signed-in plan | Email / OAuth → Adham backend → JWT session | JWT in OS keychain via `tauri-plugin-keychain` |

The entitlement service resolves features from `IdentityContext`, not from a plan name string. Plan names (`free_forever`, `pro`, `max`, `team`, `enterprise`) are display labels; entitlements are the enforcement mechanism.

---

## 2. Plan Model (Updated from `12-auth-subscriptions-and-plans.md`)

| Plan | Identity required | API key source | Core chat | Cowork tasks | Extensions | Scheduled tasks | Admin/seats |
|---|---|---|---|---|---|---|---|
| **Free Forever** | ❌ None | User-supplied (own key) | ✅ | Limited — local MCP only, no cloud orchestration sync | ✅ Local only | ❌ | ❌ |
| **Pro** | ✅ Account | Adham-hosted quota | ✅ | ✅ Full | ✅ Community + local | ✅ | ❌ |
| **Max** | ✅ Account | Adham-hosted quota (higher) | ✅ | ✅ Full + higher limits | ✅ All | ✅ | ❌ |
| **Team** | ✅ Account + seat | Org quota, seat-allocated | ✅ | ✅ Full, shared context | ✅ Org-governed | ✅ | ✅ Seat admin |
| **Enterprise** | ✅ Account + managed | Org quota, SSO, MDM | ✅ | ✅ Full, governed | ✅ Allowlist-only | ✅ | ✅ Full admin |

**Free Forever is not a trial.** It has no expiry, no nag screen, and no degradation over time. The limitation is architectural: cloud orchestration sync, Adham-hosted quota, and multi-device session state require a server-side identity. Free Forever users get the full local experience.

**Entitlement enforcement rule (confirmed from `12-auth-subscriptions-and-plans.md`):** Feature gates check entitlements, not plan names. The `EntitlementService` in `services/orchestrator/services/identity.py` evaluates `IdentityContext` → `Entitlements` map on every gated action. Plan names appear only in the UI — never in enforcement logic.

---

## 3. Core Identity Entities

Confirmed from `12-auth-subscriptions-and-plans.md` §Core entities, extended with Free Forever context:

### `IdentityContext`

```python
# packages/shared-types mapped to Pydantic in services/orchestrator/models/identity.py

from enum import Enum
from typing import Optional
from datetime import datetime
from pydantic import BaseModel

class IdentityMode(str, Enum):
    LOCAL = "local"       # Free Forever — no account
    CLOUD = "cloud"       # Signed-in plan

class PlanTier(str, Enum):
    FREE_FOREVER = "free_forever"
    PRO = "pro"
    MAX = "max"
    TEAM = "team"
    ENTERPRISE = "enterprise"

class SeatType(str, Enum):
    PERSONAL = "personal"
    STANDARD = "standard"    # Team seat without agentic features
    PREMIUM = "premium"      # Team seat with Cowork + Claude Code access
    ADMIN = "admin"

class IdentityContext(BaseModel):
    mode: IdentityMode
    
    # Cloud-only fields — None when mode == LOCAL
    user_id: Optional[str] = None
    email: Optional[str] = None
    display_name: Optional[str] = None
    avatar_url: Optional[str] = None
    
    # Plan
    plan: PlanTier = PlanTier.FREE_FOREVER
    seat_type: SeatType = SeatType.PERSONAL
    
    # Workspace / org (cloud only)
    workspace_id: Optional[str] = None
    workspace_name: Optional[str] = None
    org_id: Optional[str] = None
    
    # Session
    session_expires_at: Optional[datetime] = None
    session_is_valid: bool = True        # False if expired or network-invalidated
    
    # Entitlements (resolved from plan + seat + preview flags)
    entitlements: "Entitlements"
    
    # Usage (cloud only — None when mode == LOCAL)
    usage: Optional["UsageSummary"] = None
```

### `Entitlements`

```python
class Entitlements(BaseModel):
    # Chat
    chat_enabled: bool = True
    
    # Cowork / task orchestration
    cowork_enabled: bool = False         # False on Free Forever
    cowork_cloud_sync: bool = False      # Requires cloud plan
    
    # Models
    hosted_model_quota: bool = False     # False on Free Forever (user brings own key)
    byok_allowed: bool = True            # Always True — own API key always permitted
    
    # MCP / Extensions
    local_mcp_enabled: bool = True
    community_extensions: bool = False   # Pro+ only
    
    # Advanced
    scheduled_tasks: bool = False        # Pro+ only
    computer_use_preview: bool = False   # Opt-in, Pro/Max only, separate toggle
    
    # Org
    admin_controls: bool = False         # Team/Enterprise only
    sso_required: bool = False           # Enterprise only
    
    # Feature previews (set per-account server-side)
    preview_flags: list[str] = []
```

### `UsageSummary` (cloud plans only)

```python
class UsageSummary(BaseModel):
    period_start: datetime
    period_end: datetime
    
    # Message quota
    messages_used: int
    messages_limit: Optional[int]        # None = unlimited
    
    # Cowork task quota
    tasks_used: int
    tasks_limit: Optional[int]
    
    # Reset behavior
    resets_at: datetime
    overage_policy: str                  # "soft_block" | "hard_block" | "notify_only"
```

---

## 4. Session Lifecycle

### Free Forever (local mode)

```
App launch
    │
    ▼
Check OS keychain for API key
    │
    ├─ Key found → IdentityContext(mode=LOCAL, plan=FREE_FOREVER) → App ready
    │
    └─ Key missing → Show "Add your API key" onboarding prompt
                     (links to settings/account → API Key section)
```

No network call. No token refresh. No expiry. The session is effectively permanent as long as the API key is valid.

**Session storage:** API key is the only credential. It is stored exclusively in the OS keychain via `tauri-plugin-keychain`. It is never written to disk, never held in a config file, and never passed to the UI layer directly. The FastAPI orchestrator requests it via a Tauri command per-request, holds it in memory for the duration of the HTTP call, then discards it.

### Cloud (signed-in plans)

```
App launch
    │
    ▼
Check OS keychain for JWT refresh token
    │
    ├─ Token found + valid → Silent refresh → IdentityContext(mode=CLOUD, ...) → App ready
    │
    ├─ Token found + expired → Show "Session expired, sign in again" banner
    │   └─ User re-authenticates → New tokens stored in keychain → App ready
    │
    └─ No token → Show sign-in screen (or show Free Forever mode CTA)
```

**Token storage (confirmed from `tech-stack-decision.md` §7):**
- Access token: OS keychain, key `adham/cloud/access_token`
- Refresh token: OS keychain, key `adham/cloud/refresh_token`
- Never in `tauri-plugin-store` (non-sensitive JSON only)
- Never in any config file
- Never exposed to the UI layer as a raw string

**Session refresh:** The Rust layer owns token refresh via `keychain.rs`. The FastAPI identity service can request a token check via Tauri IPC. Refresh runs silently in the background every 30 minutes while the app is active, and on app foreground after backgrounding. A failed refresh after 3 retries transitions the session to `session_is_valid: false` and triggers the re-authentication banner.

---

## 5. Authentication Flow (Cloud Sign-In)

Sign-in uses a **web-backed OAuth flow** — the desktop app opens the Adham auth URL in the system browser, the user authenticates, and the result is delivered back to Tauri via a deep link (`adham://auth/callback`).

```
User clicks "Sign in" in settings/account
    │
    ▼
Tauri opens: https://auth.adham.app/login?client=desktop&redirect=adham://auth/callback
    │
    ▼
User authenticates in system browser (email/password or OAuth provider)
    │
    ▼
Browser redirects to: adham://auth/callback?code=AUTH_CODE
    │
    ▼
tauri-plugin-deep-link receives callback
    │
    ▼
Rust: exchange AUTH_CODE for access_token + refresh_token
    │
    ▼
Rust: store both tokens in OS keychain (tauri-plugin-keychain)
    │
    ▼
Rust: fetch IdentityContext from /api/v1/identity (authenticated)
    │
    ▼
Emit Tauri event: identity_changed { context: IdentityContext }
    │
    ▼
session.store.ts Zustand store updates → UI reflects signed-in state
```

**Tauri plugin required:** `tauri-plugin-deep-link` — already confirmed in the tech stack for handling `adham://` URL schemes (tech-stack-decision.md, Appendix A).

**Sign-out flow:**
1. Call `invoke("auth_sign_out")`
2. Rust deletes both keychain entries
3. Rust emits `identity_changed { context: IdentityContext(mode=LOCAL, plan=FREE_FOREVER) }`
4. `session.store.ts` resets to Free Forever context
5. UI shows signed-out state — the app **does not close or reset** — the user is immediately in Free Forever mode

Sign-out never destroys local data (conversations, workspaces, generated files). It only removes the cloud identity and revokes cloud-gated features.

---

## 6. IPC Contracts

### Tauri Commands — `packages/ipc-types/src/commands/keychain.ts`

```typescript
// packages/ipc-types/src/commands/keychain.ts (extends existing stub)

export interface IdentityContext {
  mode: "local" | "cloud"
  user_id: string | null
  email: string | null
  display_name: string | null
  avatar_url: string | null
  plan: "free_forever" | "pro" | "max" | "team" | "enterprise"
  seat_type: "personal" | "standard" | "premium" | "admin"
  workspace_id: string | null
  workspace_name: string | null
  org_id: string | null
  session_expires_at: string | null      // ISO 8601
  session_is_valid: boolean
  entitlements: Entitlements
  usage: UsageSummary | null
}

export interface Entitlements {
  chat_enabled: boolean
  cowork_enabled: boolean
  cowork_cloud_sync: boolean
  hosted_model_quota: boolean
  byok_allowed: boolean
  local_mcp_enabled: boolean
  community_extensions: boolean
  scheduled_tasks: boolean
  computer_use_preview: boolean
  admin_controls: boolean
  sso_required: boolean
  preview_flags: string[]
}

export interface UsageSummary {
  period_start: string
  period_end: string
  messages_used: number
  messages_limit: number | null
  tasks_used: number
  tasks_limit: number | null
  resets_at: string
  overage_policy: "soft_block" | "hard_block" | "notify_only"
}
```

```typescript
// Tauri command signatures

// Get current identity context (reads from keychain + cached state)
invoke<IdentityContext>("identity_get_context")

// Initiate web-backed sign-in (opens browser)
invoke<void>("auth_initiate_sign_in")

// Sign out — clears keychain tokens, returns to Free Forever context
invoke<void>("auth_sign_out")

// Switch workspace (cloud only — triggers identity refresh)
invoke<IdentityContext>("auth_switch_workspace", { workspace_id: string })

// Refresh entitlements from server (cloud only)
invoke<Entitlements>("identity_refresh_entitlements")

// Check a single entitlement (used by feature gates in UI)
invoke<boolean>("identity_check_entitlement", { key: keyof Entitlements })

// Tauri Events (emitted by Rust → consumed by session.store.ts)
// "identity_changed"  payload: IdentityContext
// "session_expiring"  payload: { expires_in_seconds: number }
// "session_expired"   payload: {}
// "entitlements_refreshed" payload: Entitlements
```

---

## 7. `session.store.ts` Zustand Store

```typescript
// apps/desktop/src/stores/session.store.ts

import { create } from 'zustand'
import { IdentityContext, Entitlements } from '@adham-desktop/ipc-types'
import { invoke } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'

interface SessionState {
  identity: IdentityContext | null
  isLoading: boolean
  isSigningIn: boolean

  // Computed helpers (derived from identity)
  isLocal: () => boolean              // mode === "local"
  isSignedIn: () => boolean           // mode === "cloud" && session_is_valid
  plan: () => string                  // identity.plan
  can: (key: keyof Entitlements) => boolean  // entitlement check

  // Actions
  loadIdentity: () => Promise<void>
  signIn: () => Promise<void>
  signOut: () => Promise<void>
  switchWorkspace: (workspaceId: string) => Promise<void>
  refreshEntitlements: () => Promise<void>
}

export const useSessionStore = create<SessionState>((set, get) => ({
  identity: null,
  isLoading: true,
  isSigningIn: false,

  isLocal: () => get().identity?.mode === 'local',
  isSignedIn: () =>
    get().identity?.mode === 'cloud' && get().identity?.session_is_valid === true,
  plan: () => get().identity?.plan ?? 'free_forever',
  can: (key) => Boolean(get().identity?.entitlements[key]),

  loadIdentity: async () => {
    set({ isLoading: true })
    const identity = await invoke<IdentityContext>('identity_get_context')
    set({ identity, isLoading: false })
  },

  signIn: async () => {
    set({ isSigningIn: true })
    await invoke('auth_initiate_sign_in')
    // Identity update arrives via 'identity_changed' event
  },

  signOut: async () => {
    await invoke('auth_sign_out')
    // Identity reset arrives via 'identity_changed' event
  },

  // ...
}))

// Event listeners registered in App.tsx on mount:
// listen<IdentityContext>('identity_changed', (e) => useSessionStore.setState({ identity: e.payload }))
// listen('session_expired', () => { /* show re-auth banner */ })
```

---

## 8. Entitlement Gate Pattern

Feature gates throughout the UI use a single hook-based pattern — never raw plan string checks.

```typescript
// Correct — entitlement gate
const { can } = useSessionStore()

if (!can('cowork_enabled')) {
  return <UpgradePrompt feature="cowork" />
}

// WRONG — never check plan name directly in UI
if (identity.plan === 'free_forever') { ... }  // Do not do this
```

```typescript
// apps/desktop/src/components/EntitlementGate.tsx

interface EntitlementGateProps {
  entitlement: keyof Entitlements
  children: React.ReactNode
  fallback?: React.ReactNode   // Default: <UpgradePrompt />
}

export function EntitlementGate({ entitlement, children, fallback }: EntitlementGateProps) {
  const { can } = useSessionStore()
  return can(entitlement) ? <>{children}</> : <>{fallback ?? <UpgradePrompt entitlement={entitlement} />}</>
}

// Usage:
// <EntitlementGate entitlement="cowork_enabled">
//   <CoworkSurface />
// </EntitlementGate>
```

---

## 9. UI Component Specification

### 9.1 Route

`settings/account` — accessible from `SettingsShell.tsx` sidebar nav item **Account** with a `user-circle` Lucide icon.

### 9.2 Page States

The account settings page renders a different layout depending on identity mode.

---

#### State A: Free Forever (local mode — no account)

```
Account

  ┌─────────────────────────────────────────────────────────────────┐
  │  Free Forever                                                    │
  │  Using Adham with your own API key. No account needed.          │
  │                                                                  │
  │  ○  Your API key is stored locally on this device only.         │
  │  ○  No data is sent to Adham servers.                            │
  │  ○  No usage limits imposed by Adham.                           │
  │                                                                  │
  │  API key         [Manage →]   (links to settings/api-keys)      │
  │                                                                  │
  │  ─────────────────────────────────────────────────────────────  │
  │                                                                  │
  │  Want cloud features?                                            │
  │  Sign in to access Adham-hosted quota, Cowork task sync,        │
  │  scheduled tasks, and team collaboration.                        │
  │                                                                  │
  │                              [Sign in with Adham account →]     │
  └─────────────────────────────────────────────────────────────────┘

  What's included in Free Forever
  ─────────────────────────────────
  ✅ Chat — unlimited, using your key
  ✅ Local MCP servers
  ✅ Workspace folders
  ✅ Artifacts and file export
  ✅ Extensions (local install)
  ─────────────────────────────────
  ✗  Adham-hosted model quota
  ✗  Cowork cloud task sync
  ✗  Scheduled tasks
  ✗  Community extension directory
  ✗  Team collaboration
```

**Design notes:**
- **No lock icons, no "upgrade" pressure, no countdown.** Free Forever is a first-class mode, not a degraded trial.
- The "Want cloud features?" section is informational — muted text, no bright CTA color. Teal is reserved for primary actions elsewhere.
- "Manage →" for API key opens `settings/api-keys` (FEAT-026) — not an inline field here.
- Bullet points use `✅` / `✗` (not a padlock) to frame features as included/not-included, not as locked.

---

#### State B: Signed In — Personal Plan (Pro or Max)

```
Account

  ┌─────────────────────────────────────────────────────────────────┐
  │  [Avatar]  Ilyass Motya                                         │
  │            ilyass@inopsio.com                                   │
  │            Pro plan                        [Manage billing →]   │
  └─────────────────────────────────────────────────────────────────┘

  Usage this period
  ─────────────────
  Messages    ████████░░░░  847 / 2,000   Resets in 14 days
  Cowork tasks  ███░░░░░░░░░  12 / 50    Resets in 14 days

  Features
  ─────────
  Cowork tasks       ✅ Enabled
  Scheduled tasks    ✅ Enabled
  Computer use       ○ Off    [Enable in Settings → Advanced]
  Extensions         ✅ Community + local

  ─────────────────────────────────────────────────────────────────

  Device session
  This device is authorised as part of your account.
  Last verified: Today at 6:18 PM

                                              [Sign out]
```

---

#### State C: Signed In — Team Seat

```
Account

  ┌─────────────────────────────────────────────────────────────────┐
  │  [Avatar]  Ilyass Motya                                         │
  │            ilyass@inopsio.com                                   │
  │            INOPSIO — Team                 Premium seat          │
  └─────────────────────────────────────────────────────────────────┘

  Workspace
  ─────────
  INOPSIO                        [Switch workspace ▾]
  Managed by workspace admin

  Seat type: Premium — Cowork and Claude Code access included

  Usage this period
  ─────────────────
  Messages    ██████░░░░░░  1,240 / 3,000   Resets in 8 days
  Cowork tasks  █░░░░░░░░░░░  3 / 100        Resets in 8 days

  Features
  ─────────
  Cowork tasks       ✅ Enabled by seat
  Scheduled tasks    ✅ Enabled by seat
  Extensions         ✅ Org-governed (12 approved)
  Computer use       ✗ Not available on this seat

  ─────────────────────────────────────────────────────────────────

  Device session
  Managed by INOPSIO IT
  Policy: SSO required, session expires in 8 hours

                                              [Sign out]
```

---

#### State D: Session Expired (cloud mode, invalid session)

```
  ┌─────────────────────────────────────────────────────────────────┐
  │  ⚠ Session expired                                              │
  │  Sign in again to restore access to cloud features.             │
  │  Your local data and Free Forever features are unaffected.      │
  │                                                                  │
  │                              [Sign in again →]                  │
  └─────────────────────────────────────────────────────────────────┘
```

This banner also appears as a non-blocking notification in the `StatusBar.tsx` when the session expires mid-session. The user can continue using Free Forever features without re-authenticating.

---

### 9.3 `AccountView.tsx` Component Tree

```
AccountView.tsx
├── FreeForeverPanel.tsx          (mode === "local")
│   ├── FreeForeverFeatureList.tsx
│   └── SignInCTA.tsx
├── CloudAccountPanel.tsx         (mode === "cloud")
│   ├── AccountHeader.tsx         (avatar, name, email, plan badge)
│   ├── UsagePanel.tsx            (quota bars, reset timer)
│   ├── FeatureStatusList.tsx     (feature toggles read-only for gated features)
│   ├── WorkspaceSwitcher.tsx     (team/enterprise only)
│   ├── DeviceSessionPanel.tsx    (last verified, managed policy indicator)
│   └── SignOutButton.tsx
└── SessionExpiredBanner.tsx      (shown when session_is_valid === false)
```

### 9.4 `UsagePanel.tsx`

Shows quota bars for messages and Cowork tasks. Hidden entirely in Free Forever mode (no quota to show).

```typescript
interface UsagePanelProps {
  usage: UsageSummary
  entitlements: Entitlements
}
```

**Progress bar rules:**
- 0–75%: neutral `--color-primary` (teal) fill
- 75–90%: `--color-warning` (amber) fill + tooltip "Approaching limit"
- 90–100%: `--color-error` (red) fill + inline note "Almost at limit — resets in N days"
- 100%: Red fill + "Limit reached" + behavior note based on `overage_policy`

`tabular-nums` on all quota numbers. Reset countdown formatted as "Resets in N days" (>2 days), "Resets tomorrow", "Resets today".

---

## 10. Onboarding — First Launch Identity Decision

Confirmed from `12-auth-subscriptions-and-plans.md` §Onboarding: the onboarding flow must explain plan eligibility before the user enters gated features.

**First launch decision screen** (shown once, on first app open):

```
Welcome to Adham

How do you want to use Adham?

  ┌─────────────────────────────┐  ┌─────────────────────────────┐
  │  🔑 Use your own API key    │  │  ☁ Sign in to Adham         │
  │                             │  │                             │
  │  Free forever. No account   │  │  Pro, Max, Team, or         │
  │  needed. Your key, your     │  │  Enterprise plan. Hosted    │
  │  data, your machine.        │  │  quota, Cowork sync,        │
  │                             │  │  team features.             │
  │  [Start with my key →]      │  │  [Sign in →]                │
  └─────────────────────────────┘  └─────────────────────────────┘

  Not sure? You can always switch in Settings → Account.
```

**"Start with my key →"** → navigates to `settings/api-keys` (FEAT-026) to add the key, then lands in the main app in Free Forever mode.

**"Sign in →"** → triggers `auth_initiate_sign_in`, opens browser, returns to app when complete.

This screen is stored in `config/user.json` as `onboarding_completed: true` after either path is chosen. It never shows again.

---

## 11. Sidebar Identity Badge

The app sidebar (`Sidebar.tsx`) shows a compact identity indicator at the bottom, below navigation items:

**Free Forever state:**
```
🔑 Free Forever
   API key active
```

**Signed-in state:**
```
[Avatar] Ilyass Motya
         Pro · INOPSIO
```

**Session expired state:**
```
⚠ [Avatar] Ilyass Motya
            Session expired
```

Clicking the badge navigates to `settings/account`. This replaces what was listed in the monorepo stub as the generic account nav item.

---

## 12. FastAPI Identity Service

The `services/orchestrator/services/identity.py` service is the entitlement enforcement layer for the orchestrator. It reads `IdentityContext` from the Rust layer at task-start and validates that the requested operation is permitted.

```python
# services/orchestrator/services/identity.py

class IdentityService:

    async def get_context(self) -> IdentityContext:
        """
        Fetches identity context from Tauri IPC.
        Called at orchestrator startup and on 'identity_changed' event.
        Cached in-memory; invalidated on event.
        """
        ...

    def require_entitlement(self, context: IdentityContext, key: str) -> None:
        """
        Raises EntitlementError if the entitlement is False.
        Called before any plan-gated operation starts.
        Never checks plan name — only checks entitlements map.
        """
        if not getattr(context.entitlements, key, False):
            raise EntitlementError(
                code="ENTITLEMENT_DENIED",
                entitlement=key,
                plan=context.plan,
                message=f"Feature '{key}' is not available on your current plan.",
                upgrade_route="settings/account"
            )

    async def check_usage_allowance(self, context: IdentityContext, feature: str) -> None:
        """
        For cloud plans: validates remaining quota before starting a task.
        For Free Forever (local mode): always passes — no quota enforced by Adham.
        """
        if context.mode == IdentityMode.LOCAL:
            return  # No quota enforcement in Free Forever mode
        # Cloud quota check ...
```

**Free Forever quota rule:** The orchestrator never imposes message or task limits on Free Forever users. Rate limits come from the user's own Anthropic API key, enforced by Anthropic's infrastructure — not by Adham.

---

## 13. Rust Commands — `apps/desktop/src-tauri/commands/keychain.rs`

The existing `keychain.rs` stub in the monorepo handles generic get/set. This spec adds the auth-specific commands:

```rust
// apps/desktop/src-tauri/commands/keychain.rs (extensions)

#[tauri::command]
pub async fn identity_get_context(
    state: tauri::State<'_, AppState>,
) -> Result<IdentityContext, AppError> {
    // 1. Check keychain for cloud refresh token
    // 2. If found and valid → build cloud IdentityContext from cached state
    // 3. If not found → build local IdentityContext (Free Forever)
    // 4. Resolve entitlements from plan + seat type + preview flags
}

#[tauri::command]
pub async fn auth_initiate_sign_in(
    app: tauri::AppHandle,
) -> Result<(), AppError> {
    // 1. Generate PKCE code_verifier + code_challenge
    // 2. Open browser: https://auth.adham.app/login?...
    // 3. Wait for deep-link callback via tauri-plugin-deep-link
    // 4. Exchange auth code for tokens
    // 5. Store tokens in keychain
    // 6. Fetch IdentityContext from API
    // 7. Emit identity_changed event
}

#[tauri::command]
pub async fn auth_sign_out(
    app: tauri::AppHandle,
    state: tauri::State<'_, AppState>,
) -> Result<(), AppError> {
    // 1. Delete cloud tokens from keychain
    // 2. Clear cached IdentityContext
    // 3. Build local (Free Forever) IdentityContext
    // 4. Emit identity_changed { context: local_context }
}

#[tauri::command]
pub async fn identity_refresh_entitlements(
    state: tauri::State<'_, AppState>,
) -> Result<Entitlements, AppError> {
    // Cloud only: fetch /api/v1/identity/entitlements with access token
    // Update cached context, emit entitlements_refreshed event
}
```

---

## 14. Config — What Is and Is Not Stored

| Data | Storage | Location | Notes |
|---|---|---|---|
| Cloud access token | OS keychain | `adham/cloud/access_token` | Never on disk |
| Cloud refresh token | OS keychain | `adham/cloud/refresh_token` | Never on disk |
| User API key | OS keychain | `adham/local/api_key` | Managed by FEAT-026 |
| Last known identity context | In-memory only | `AppState.identity` | Re-fetched on launch |
| Onboarding completed flag | `config/user.json` | `onboarding_completed: bool` | Via `tauri-plugin-store` |
| Active workspace ID | `config/user.json` | `active_workspace_id: string \| null` | Via `tauri-plugin-store` |
| Computer use toggle | `config/user.json` | `computer_use_enabled: bool` | Phase 7 only |

**No identity data is written to disk in plaintext.** `config/user.json` contains non-sensitive preferences only. Tokens and API keys are keychain-only, confirmed from `tech-stack-decision.md` §7.

---

## 15. Error Handling

| Error | Context | User-facing message | Recovery |
|---|---|---|---|
| `ENTITLEMENT_DENIED` | Task start | "[Feature] is not available on your plan." + upgrade CTA | Link to `settings/account` |
| `SESSION_EXPIRED` | Any cloud request | "Your session has expired. Sign in again." | Sign-in button in banner |
| `AUTH_CALLBACK_FAILED` | Sign-in callback | "Sign-in failed. Please try again." | Retry button |
| `TOKEN_REFRESH_FAILED` (3 retries) | Background refresh | Banner: "Session expired — sign in to continue cloud features" | Non-blocking — Free Forever features continue |
| `QUOTA_EXCEEDED` | Task start (cloud) | "You've reached your [feature] limit. Resets in N days." | Wait or upgrade |
| `KEYCHAIN_ACCESS_DENIED` | App launch | "Adham cannot access the system keychain. Check system permissions." | Link to system privacy settings |
| `NO_API_KEY` (Free Forever) | Chat send | "Add your API key to start chatting." | Link to `settings/api-keys` |

---

## 16. Phase 1 Delivery Checklist

### Rust — `commands/keychain.rs` + `state/appstate.rs`

- [ ] `identity_get_context` — reads keychain, resolves correct `IdentityContext` (local or cloud), resolves entitlements
- [ ] `auth_initiate_sign_in` — PKCE flow, browser open, deep-link callback, token exchange, keychain store, event emit
- [ ] `auth_sign_out` — keychain clear, Free Forever context emit
- [ ] `identity_refresh_entitlements` — cloud only, updates cached context, emits event
- [ ] `tauri-plugin-deep-link` registered for `adham://auth/callback`
- [ ] Token refresh background loop (30-minute interval, app-foreground trigger)
- [ ] `session_expiring` event emitted 5 minutes before expiry
- [ ] `session_expired` event emitted on expiry or refresh failure (3 retries)
- [ ] Free Forever mode resolves without any network call

### UI — `apps/desktop/src/surfaces/settings/AccountView.tsx`

- [ ] Route `settings/account` registered in TanStack Router
- [ ] `FreeForeverPanel.tsx` — correct layout, feature list, sign-in CTA (no lock icons, no pressure)
- [ ] `CloudAccountPanel.tsx` — renders for Pro, Max, Team, Enterprise seat variants
- [ ] `UsagePanel.tsx` — quota bars with 3-tier color states, reset countdown
- [ ] `WorkspaceSwitcher.tsx` — shown for Team/Enterprise only
- [ ] `DeviceSessionPanel.tsx` — last verified, managed-policy indicator for org seats
- [ ] `SessionExpiredBanner.tsx` — non-blocking, Free Forever continues working
- [ ] `AccountView.tsx` renders correct state based on `identity.mode` and `session_is_valid`
- [ ] Sidebar identity badge — Free Forever, Signed in, Session expired variants

### Onboarding

- [ ] First-launch identity decision screen — two equal cards (no visual pressure toward sign-in)
- [ ] "Start with my key →" path — navigates to `settings/api-keys`, marks onboarding complete
- [ ] "Sign in →" path — initiates browser auth flow, marks onboarding complete
- [ ] `onboarding_completed` flag persisted in `config/user.json` via `tauri-plugin-store`

### State + Types

- [ ] `session.store.ts` — `isLocal()`, `isSignedIn()`, `plan()`, `can()` helpers implemented
- [ ] `EntitlementGate.tsx` — wraps any feature, uses `can()` not plan name string
- [ ] `UpgradePrompt.tsx` — shown by `EntitlementGate` fallback, links to `settings/account`
- [ ] `packages/ipc-types/src/commands/keychain.ts` — `IdentityContext`, `Entitlements`, `UsageSummary` types finalised
- [ ] `packages/shared-types/src/identity.ts` — types exported and matched to Pydantic models

### FastAPI

- [ ] `services/identity.py` — `get_context()`, `require_entitlement()`, `check_usage_allowance()` implemented
- [ ] Free Forever path in `check_usage_allowance()` — always passes, no quota enforced
- [ ] `EntitlementError` raised with `upgrade_route` field for UI action links

---

## 17. Open Questions

| # | Question | Owner | Target |
|---|---|---|---|
| 1 | What are the exact Free Forever feature limits for Cowork? Current spec says "local MCP only, no cloud orchestration sync." Does this mean Cowork task runs are fully disabled in Free Forever, or available in a locally-only mode (no cloud persistence)? This affects how `cowork_enabled` is set in the local entitlements. | Product | Phase 1 kickoff |
| 2 | Should Free Forever users see the community extension directory in read-only mode (browse but not install) or is the directory hidden entirely? | Product | Phase 1 kickoff |
| 3 | The sign-in flow requires `https://auth.adham.app` to exist. Is a Phase 1 stub server in scope, or is cloud sign-in deferred to Phase 2 (making Phase 1 Free Forever-only)? If Phase 2, the `auth_initiate_sign_in` command can be stubbed with a "coming soon" response. | Engineering | Phase 1 kickoff |
| 4 | PKCE token exchange in Rust — does `tauri-plugin-http` handle the POST to the token endpoint, or do we need a dedicated `reqwest` call in `keychain.rs`? `tauri-plugin-http` is confirmed in the stack — verify it supports custom headers and POST body needed for OAuth code exchange. | Backend | Phase 0 verification |
| 5 | Session binding to device — does the Adham backend issue device-specific refresh tokens (tied to a device fingerprint or Tauri-generated device ID), or are tokens portable across devices? Device-specific tokens reduce risk if a keychain entry leaks. | Security | Phase 2 design |
