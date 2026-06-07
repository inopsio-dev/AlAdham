# Settings Surface Gap Analysis
**Document type:** Gap Analysis  
**Scope:** All Settings routes in `apps/desktop/src/surfaces/settings/`  
**Source of truth:** Space files (19 architecture docs + 3 completed feature specs)  
**Status:** Phase 0 planning input  
**Brand:** Al Adham — referred to in-product as *Adham*

---

## Executive Summary

Three Settings feature specs are complete and production-ready: FEAT-001 (API Key Manager), FEAT-002 (Extensions Manager), and FEAT-003 (Connectors). Cross-referencing those specs against the `SettingsShell.tsx` sidebar visible in `monorepo-structure.md`, the build phase map in `16-build-phases.md`, the auth/plans model in `12-auth-subscriptions-and-plans.md`, and the config schema in `07-config-schema.md` reveals **eight additional settings surfaces** that have no feature spec yet. Two of them — Account/Identity and Appearance — are Phase 1 blockers. The remainder are required before Phase 3–7 exits.

---

## Settings Route Inventory

The monorepo already defines these routes in `apps/desktop/src/surfaces/settings/`:

| Route | Component file referenced | Feature Spec | Phase | Status |
|---|---|---|---|---|
| `settings/api-keys` | `ApiKeyManagerView.tsx` | FEAT-001 | 1 | ✅ Complete |
| `settings/extensions` | `ExtensionsView.tsx` | FEAT-002 | 2 | ✅ Complete |
| `settings/connectors` | `ConnectorsView.tsx` | FEAT-003 | 3 | ✅ Complete |
| `settings/account` | `AccountView.tsx` | **FEAT-004** | 1 | ❌ Missing spec |
| `settings/appearance` | `AppearanceView.tsx` | **FEAT-005** | 1 | ❌ Missing spec |
| `settings/permissions` | `PermissionsView.tsx` | **FEAT-006** | 2 | ❌ Missing spec |
| `settings/mcp-config` | `McpConfigEditor.tsx` | **FEAT-007** | 2 | ❌ Missing spec (partial in FEAT-002) |
| `settings/workspace` | *(not yet in monorepo file)* | **FEAT-008** | 1 | ❌ Missing spec |
| `settings/models` | *(not yet in monorepo file)* | **FEAT-009** | 1 | ❌ Missing spec |
| `settings/notifications` | *(not yet in monorepo file)* | **FEAT-010** | 2 | ❌ Missing spec |
| `settings/shortcuts` | *(not yet in monorepo file)* | **FEAT-011** | 3 | ❌ Missing spec |

> **Note:** `McpConfigEditor.tsx` appears in FEAT-002 as a sub-component of Extensions Manager (the raw JSON editor). It is partially specified there, but a dedicated `settings/mcp-config` route for the advanced/power-user path requires its own surface spec.

---

## Gap Analysis — Each Missing Spec

---

### FEAT-004 — Account & Identity View
**Route:** `settings/account`  
**Phase:** 1 (blocker — app cannot boot without sign-in state)  
**Component:** `AccountView.tsx`

#### What the files say
`12-auth-subscriptions-and-plans.md` defines the full auth model: sign-in/out, session refresh, multi-device sessions, plan tiers (Free / Pro / Max / Team / Enterprise), entitlement objects, device trust, workspace/seat switching, and forced re-auth for sensitive changes. It explicitly recommends the following UI surfaces:

- Sign-in screen with workspace and plan information
- Feature availability screen (active entitlements: Cowork, computer use preview)
- Upgrade / seat-request flow when user hits a gated feature
- Usage panel showing current limits, remaining quota, reset behavior

`15-clone-architecture.md` includes `identity.py` in the FastAPI orchestrator, and `monorepo-structure.md` lists `identity.ts` in `packages/shared-types/src/` with `UserSession`, `PlanTier`, `Entitlement` types.

#### What is missing
No feature spec exists for:
- The sign-in flow (web-backed OAuth / magic link — auth mechanism not chosen)
- Session state display (active device, workspace, seat type)
- Plan tier display with feature availability per entitlement
- Upgrade CTA flow (what happens when an unentitled feature is accessed)
- Sign-out and session revocation
- Multi-workspace / account switching UI
- Forced re-auth trigger conditions (billing change, preview feature enable)
- SSO path (flagged as Phase 7 enterprise but the hook needs to exist in Phase 1)

#### Confirmed from files
- Auth model and plan tier structure — confirmed from `12-auth-subscriptions-and-plans.md`
- `UserSession`, `PlanTier`, `Entitlement` TypeScript types — confirmed from `monorepo-structure.md`
- `session.store.ts` Zustand store — confirmed from `monorepo-structure.md`
- `identity.py` FastAPI service — confirmed from `monorepo-structure.md`
- `identity.ts` FastAPI router — confirmed from `monorepo-structure.md`

#### Recommended scope for FEAT-004
- Sign-in / sign-out UI (web auth redirect via Tauri deep-link)
- Session display: account email, avatar, plan badge, workspace name
- Entitlement summary: feature tiles for Cowork, computer use, preview features with enabled/locked/upgrade states
- Workspace/account switcher (personal + org contexts)
- Usage panel: per-feature quota, rolling window, remaining, reset date
- Upgrade flow: in-app CTA → system browser → Adham billing page
- Force re-auth gate: triggered by enabling computer use preview or changing billing

---

### FEAT-005 — Appearance
**Route:** `settings/appearance`  
**Phase:** 1 (user-visible on first launch)  
**Component:** `AppearanceView.tsx`

#### What the files say
`07-config-schema.md` defines a `config/user.json` schema with an `appearance` block (referenced but schema body not fully shown in search results — needs retrieval). `monorepo-structure.md` references `tokens.css`, `base.css`, and `surfaces.css` in the UI layer, confirming a token-based design system. `tech-stack-decision.md` confirms Tailwind v4 and a CSS variable design system.

#### What is missing
No feature spec exists for:
- Theme selection (Light / Dark / System)
- Font size / density options (Compact / Default / Spacious)
- Sidebar layout options
- Color accent overrides (if supported)
- Language / locale selection
- Persistence via `tauri-plugin-store` (`config/user.json`)

#### Confirmed from files
- `AppearanceView.tsx` component slot — confirmed from `monorepo-structure.md`
- CSS variable token system (`tokens.css`) — confirmed from `monorepo-structure.md`
- `tauri-plugin-store` for config persistence — confirmed from `tech-stack-decision.md`, `07-config-schema.md`

#### Recommended scope for FEAT-005
- Theme toggle: Light / Dark / System (persists to `user.json appearance.theme`)
- Density: Compact / Default / Spacious (adjusts `--space-*` token multiplier)
- Font size: Small / Medium / Large (adjusts `--text-base` clamp floor)
- Sidebar: Icon-only / Icon + Label / Wide
- Live preview of changes (no Save button — apply immediately, persist on change)
- Reset to defaults

---

### FEAT-006 — Permissions Manager
**Route:** `settings/permissions`  
**Phase:** 2 (required before Extensions launch)  
**Component:** `PermissionsView.tsx`

#### What the files say
`08-files-folders-and-permissions.md` defines the full permission class taxonomy: `read_local_files`, `write_local_files`, `execute_local_commands`, `reach_external_networks`, `use_stored_credentials`, `open_browser_sessions`, `control_screen_and_input`, `install_extensions`. `15-clone-architecture.md` confirms `crates/permission-engine` with `grants.rs` and `policy.rs`. FEAT-002 uses `permission_request` IPC command and PermissionGrant objects during the install wizard — but there is no standalone surface for reviewing, editing, and revoking all grants in aggregate.

#### What is missing
No feature spec exists for:
- A unified grants view showing all active `PermissionGrant` objects across all extensions and connectors
- Per-grant revocation UI
- Permission class descriptions (human-readable explanations for each class)
- Workspace-scoped grant display (which workspace root each `read_local_files` grant covers)
- Org-level policy overrides display (Phase 5+: which permissions are locked by admin)
- Audit trail link from a grant to the tasks that used it

#### Confirmed from files
- `PermissionsView.tsx` component slot — confirmed from `monorepo-structure.md`
- `PermissionGrant`, `PermissionClass`, `TrustTier` shared types — confirmed from `monorepo-structure.md`
- `permission_request` IPC command (2.3) — referenced in FEAT-002
- `crates/permission-engine` with `grants.rs` — confirmed from `monorepo-structure.md`

#### Recommended scope for FEAT-006
- Grant list: all active PermissionGrant objects, grouped by extension / connector / built-in
- Each grant shows: permission class, scope (workspace path or service), granted date, last used, revoke action
- Permission class glossary (expandable descriptions)
- Revoke all grants for a given extension (shortcut before uninstall)
- Empty state: "No permissions granted yet. Install an extension to see grants here."
- Phase 5 addition: org policy locks shown inline (greyed-out, non-revocable)

---

### FEAT-007 — MCP Configuration Editor (Standalone Route)
**Route:** `settings/mcp-config`  
**Phase:** 2 (power-user path, needed at MCP launch)  
**Component:** `McpConfigEditor.tsx` (already partially spec'd in FEAT-002 §10)

#### What the files say
FEAT-002 §10 specifies `McpConfigEditor.tsx` as a sub-surface accessible from the Extensions view header ("Edit config"). It covers JSON editing, schema validation, atomic save via `config_write_mcp_servers`, and backward compatibility with `claude_desktop_config.json` format. However, this is treated as a modal/overlay within the Extensions view, not a standalone settings route.

#### What is missing
The standalone `settings/mcp-config` route needs:
- A dedicated full-page surface (not just an overlay) for users who primarily manage MCP via JSON
- Import from `claude_desktop_config.json` (migration path from Claude Desktop)
- Export current config as JSON
- Multi-server diff view: show what changed after an edit
- Documentation links per server entry (from manifest `docsurl`)
- Server health status inline (running / stopped / error per entry)

#### Confirmed from files
- `McpConfigEditor.tsx` partial spec — confirmed from FEAT-002 §10
- `McpServersConfig` schema — referenced in FEAT-002
- `config_write_mcp_servers` / `config_read_mcp_servers` IPC commands — confirmed from FEAT-002

#### Recommended scope for FEAT-007
- Promote `McpConfigEditor.tsx` to a full `settings/mcp-config` route
- Add: Import from `claude_desktop_config.json` migration wizard
- Add: Export current `mcpservers.json`
- Add: Inline server status badges (live from `MCP_SERVER_STATE_CHANGED` events)
- Add: Per-entry documentation link from manifest

---

### FEAT-008 — Workspace Settings
**Route:** `settings/workspace`  
**Phase:** 1 (required before file access works)  
**Component:** `WorkspaceSettingsView.tsx` *(not yet in monorepo file)*

#### What the files say
`08-files-folders-and-permissions.md` defines workspace roots, scoped file access, the `WorkspaceRoot` model (`path`, `label`, `permissions`, `trusted`), and the `select_workspace_root` Tauri command. `monorepo-structure.md` confirms `workspace.store.ts` (Zustand), `useWorkspace.ts` hook, `workspace.rs` Rust commands, and `WorkspaceRootPicker.tsx` component. However, none of this is assembled into a feature spec for the settings surface.

#### What is missing
No feature spec exists for:
- Add / remove workspace roots via `select_workspace_root` (native file picker)
- Display trust level per workspace root (trusted / restricted)
- Per-root permission summary (which extensions have read/write access)
- Default workspace selection (used when no project specifies one)
- Workspace label editing
- Recent workspaces list (for quick re-add)

#### Confirmed from files
- `WorkspaceRoot` model with `path`, `label`, `permissions`, `trusted` — confirmed from `08-files-folders-and-permissions.md`
- `select_workspace_root` Tauri command — confirmed from `monorepo-structure.md`
- `workspace.store.ts` Zustand store — confirmed from `monorepo-structure.md`
- `WorkspaceRootPicker.tsx` component — confirmed from `monorepo-structure.md`

#### Recommended scope for FEAT-008
- Workspace root list: path, label, trust indicator, active/inactive toggle
- Add root: native folder picker via `dialog_open`, writes to `config/workspace.json`
- Remove root: confirmation dialog, revokes associated file permissions
- Trust toggle: Trusted (full read/write allowed) vs Restricted (read-only)
- Extension access summary: "3 extensions have read access to this folder"
- Default workspace picker (used for new tasks with no project context)

---

### FEAT-009 — Model & Provider Settings
**Route:** `settings/models`  
**Phase:** 1 (required for model selection at launch)  
**Component:** `ModelsView.tsx` *(not yet in monorepo file)*

#### What the files say
FEAT-001 (API Key Manager) handles key storage and provider activation. `services/model-gateway` is confirmed in `monorepo-structure.md` with `providers/registry.py` and `routers/providers.py`. However, no spec covers the user-facing model selection experience: choosing a default model, viewing the available model catalog per provider, setting per-surface model preferences (Chat vs Cowork vs Code), or configuring model parameters (temperature, max tokens).

#### What is missing
No feature spec exists for:
- Default model selection (global fallback)
- Per-surface model selection (Chat / Cowork / Code / Design can use different models)
- Model catalog browser (all models available across active providers)
- Model parameter configuration (temperature, max tokens, top-p) — per surface or global
- Model capability display (context window, supports vision, supports tools, cost tier)
- OpenRouter model browser (the full catalog from `GET /api/v1/models`)

#### Confirmed from files
- `services/model-gateway` with `providers/registry.py` — confirmed from `monorepo-structure.md`
- `ProviderRegistryEntry` with `models_count`, `verification_status` — confirmed from FEAT-001
- `OpenRouter covers_all` flag — confirmed from FEAT-001 §10
- Model routing in orchestrator — referenced in `tech-stack-decision.md` §5

#### Recommended scope for FEAT-009
- Default model picker: dropdown of all active provider models
- Per-surface overrides: Chat / Cowork / Code / Design each have their own model picker (falls back to default)
- Model catalog table: provider, model ID, context window, vision, tool use, cost tier
- Parameter controls: temperature slider (0–1), max tokens input, per surface
- OpenRouter catalog browser: searchable list when OpenRouter key is active
- "Recommended for Cowork" badge on models with strong tool-use performance

---

### FEAT-010 — Notifications
**Route:** `settings/notifications`  
**Phase:** 2 (needed when background tasks and scheduled jobs exist)  
**Component:** `NotificationsView.tsx` *(not yet in monorepo file)*

#### What the files say
`monorepo-structure.md` confirms `tauri-plugin-notification` is bundled. `16-build-phases.md` Phase 4 describes task completion events and the task engine emitting status updates. The tech spec references `tauri-plugin-notification` for "System notifications for task completion." No spec covers what notifications exist, how they are grouped, or how users control them.

#### What is missing
No feature spec exists for:
- Notification categories: task completed, task failed, task needs approval, extension crashed, connector token expired, update available
- Per-category enable/disable toggle
- Sound on/off toggle
- Do Not Disturb schedule (hours when notifications are suppressed)
- Notification history / log (view past notifications)
- macOS: focus mode integration (respect system Focus)
- Windows: action center integration

#### Confirmed from files
- `tauri-plugin-notification` declared in `apps/desktop/package.json` — confirmed from `monorepo-structure.md`
- Task completion event emission — referenced in `tech-stack-decision.md` §3
- `update-events.ts` event types — confirmed from `monorepo-structure.md`

#### Recommended scope for FEAT-010
- Category list with toggle per type (task complete, task fail, approval needed, extension error, connector expired, update ready)
- Sound toggle (uses `tauri-plugin-notification` sound parameter)
- DND schedule (quiet hours start/end time, persisted to `user.json`)
- Notification log: last 50 notifications with timestamp, type, dismiss all
- Platform note: macOS requires notification permission prompt (handled at first launch, not here)

---

### FEAT-011 — Keyboard Shortcuts
**Route:** `settings/shortcuts`  
**Phase:** 3 (quality-of-life, not a blocker)  
**Component:** `ShortcutsView.tsx` *(not yet in monorepo file)*

#### What the files say
`monorepo-structure.md` references `CommandPalette.tsx` (CmdK) in the shell layer. `04-user-flows.md` describes surface switching and command palette access. No spec covers the global shortcut registry, customizable bindings, or the Tauri global shortcut plugin.

#### What is missing
No feature spec exists for:
- Global shortcut registry (app-level shortcuts that work even when Adham is not in focus)
- Surface navigation shortcuts (Cmd+1 Chat, Cmd+2 Cowork, Cmd+3 Code, Cmd+4 Design)
- Command palette shortcut (Cmd+K)
- In-app action shortcuts (new chat, approve task, cancel task, open workspace)
- Custom binding support (user can rebind any shortcut)
- Conflict detection (if a new binding clashes with an existing one)
- Export / import shortcut profile

#### Confirmed from files
- `CommandPalette.tsx` with CmdK — confirmed from `monorepo-structure.md`
- Surface navigation structure (Chat, Cowork, Code, Design) — confirmed from `monorepo-structure.md`
- `tauri-plugin-global-shortcut` not yet listed in `package.json` — **appears missing from dependency list**

#### Recommended scope for FEAT-011
- Shortcut table: action name, default binding, current binding, edit button
- Groupings: Navigation, Chat, Cowork, Code, Design, System
- Click-to-record new binding (capture next keypress)
- Conflict warning inline
- Reset all to defaults
- Add `tauri-plugin-global-shortcut` to `apps/desktop/package.json` (currently missing)

---

## Settings Shell Navigation — Recommended Final Sidebar

Based on the full inventory above, the `SettingsShell.tsx` sidebar should have:

```
Settings
├── Account                    FEAT-004  Phase 1
├── Appearance                 FEAT-005  Phase 1
├── Workspace                  FEAT-008  Phase 1
├── Models                     FEAT-009  Phase 1
├── API Keys                   FEAT-001  Phase 1  ✅ Spec complete
├── Extensions                 FEAT-002  Phase 2  ✅ Spec complete
├── MCP Configuration          FEAT-007  Phase 2
├── Permissions                FEAT-006  Phase 2
├── Connectors                 FEAT-003  Phase 3  ✅ Spec complete
├── Notifications              FEAT-010  Phase 2
└── Shortcuts                  FEAT-011  Phase 3
```

---

## Config Storage Mapping — All Settings Surfaces

All settings surfaces write through `tauri-plugin-store` via the `config_set` / `config_get` IPC commands. The config schema in `07-config-schema.md` must be extended with:

| Settings surface | Config scope | Config key prefix | Notes |
|---|---|---|---|
| Account | `user` | `identity.*` | Session handled separately in keychain |
| Appearance | `user` | `appearance.*` | Already referenced in `07-config-schema.md` |
| Workspace | `workspace` | `workspace.roots[]` | Already defined in `08-files-folders-and-permissions.md` |
| Models | `user` | `models.*` | New — not yet in config schema |
| API Keys | `user` | `apikeys.providers` | ✅ Defined in FEAT-001 |
| Extensions | `user` | `extensions.registry` | ✅ Defined in FEAT-002 |
| MCP Config | `workspace` | `mcp_servers` | ✅ Defined in FEAT-002 |
| Permissions | `user` | `permissions.grants[]` | New — not yet in config schema |
| Connectors | `user` | `connectors.*` | ✅ Defined in FEAT-003 |
| Notifications | `user` | `notifications.*` | New — not yet in config schema |
| Shortcuts | `user` | `shortcuts.*` | New — not yet in config schema |

> **Action item:** `07-config-schema.md` must be updated to add `models`, `permissions.grants`, `notifications`, and `shortcuts` blocks before Phase 1 exit.

---

## Cross-Cutting Gaps (Not Surface-Specific)

These gaps appear across multiple settings surfaces and require a single decision before writing specs:

### 1. Auth Mechanism — Not Chosen
`12-auth-subscriptions-and-plans.md` describes web-backed sign-in but does not choose a specific mechanism. The options relevant to a Tauri desktop app are:

- **Magic link email** — simple, no password, requires email server
- **OAuth2 social login** (Google, GitHub) — fast, familiar, requires OAuth app registration
- **Username + password** — traditional, requires hashed credential storage
- **Self-hosted auth server** (Supabase Auth, Keycloak) — most flexible for enterprise

This decision gates FEAT-004 entirely. **Must be resolved before Phase 1 kickoff.**

### 2. `tauri-plugin-global-shortcut` Not Listed
The `apps/desktop/package.json` in `monorepo-structure.md` does not include `@tauri-apps/plugin-global-shortcut`. This is required for FEAT-011 and for any global hotkeys (e.g., show/hide Adham window from tray). **Must be added to the dependency list.**

### 3. `07-config-schema.md` Incomplete Coverage
The config schema doc is referenced repeatedly but its full content was not visible in search results. Four new config blocks need to be added (`models`, `permissions.grants`, `notifications`, `shortcuts`) before Phase 1 exits. **A dedicated pass on `07-config-schema.md` is needed after FEAT-004 through FEAT-009 are drafted.**

### 4. Settings Shell Route Guard
`settings/account` must be the only settings route accessible before sign-in is complete. All other settings routes should redirect to `settings/account` if `session.store.ts` has no active session. This route guard logic is not currently specified anywhere.

### 5. Enterprise Settings (Phase 7 — Noted, Not Specified)
`12-auth-subscriptions-and-plans.md` references SSO, admin-managed identity, org-level policy, seat management, and extension blocklists. None of these have specs. They are correctly deferred to Phase 5–7 but should be **listed as placeholder routes** in `SettingsShell.tsx` from Phase 1, hidden behind an `entitlement.isEnterprise` gate, to avoid a navigation restructure later.

---

## Summary — What to Build Next

| Priority | Spec to write | Blocks |
|---|---|---|
| 1 | FEAT-004 Account & Identity | App boot, sign-in, session, plan display |
| 2 | FEAT-005 Appearance | First-launch UX, theme persistence |
| 3 | FEAT-008 Workspace | Phase 1 file access, workspace roots |
| 4 | FEAT-009 Models | Model selection, Phase 1 chat |
| 5 | FEAT-006 Permissions | Phase 2 exit gate, extensions launch |
| 6 | FEAT-007 MCP Config (standalone) | Phase 2 power-user path |
| 7 | FEAT-010 Notifications | Phase 2, background task feedback |
| 8 | FEAT-011 Shortcuts | Phase 3, quality of life |

**Before writing any of the above:** resolve the auth mechanism decision (gap §1 above), and do a full read of `07-config-schema.md` to extend it with the four missing config blocks.

