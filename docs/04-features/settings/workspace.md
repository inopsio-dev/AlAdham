# Feature Spec: Adham Settings — Workspace

**Document type:** Feature Specification  
**Feature ID:** FEAT-008  
**Status:** Draft  
**Phase:** 1  
**Surface:** `settings/workspace`  
**Feeds into:** `crates/file-service`, `apps/desktop/src-tauri/commands/workspace.rs`, `packages/ipc-types/src/commands/workspace.ts`, `apps/desktop/src/surfaces/settings/`, `stores/workspace.store.ts`  
**Depends on:** IPC Contract Specs §3 Workspace Commands, `08-files-folders-and-permissions.md`, `tauri-plugin-fs` capability manifest, `tauri-plugin-dialog`  
**Brand:** Al Adham — referred to in-product as **Adham**

---

## 1. Feature Summary

The Adham Workspace Settings panel is the primary surface where users manage their **workspace roots** — the folder or folders on disk that Adham is permitted to read from and write to during task execution.

This surface covers four responsibilities:

1. **Add workspace roots** — select folders via native OS file picker, assign a permission tier and trust level
2. **Review and manage active roots** — rename aliases, change tier, remove roots, view last-used timestamps
3. **Per-root project settings** — show whether a `workspace.adhamdesktop.project.json` exists in a root and allow opening it in the system editor
4. **Workspace history** — recently removed roots that can be re-added

This is a Phase 1 blocker. No orchestrated task can write to disk without at least one active workspace root configured. The Workspace surface is also the primary trust-management UI before `settings/permissions` (FEAT-006, Phase 2) is available.

---

## 2. User Stories

1. As a new user, I want to add a working folder so that Adham can read and save files there during tasks.
2. As a user with multiple projects, I want to manage separate workspace roots for different projects so I can switch context without re-granting access.
3. As a security-conscious user, I want to assign a read-only tier to sensitive folders so that Adham can reference them without modifying anything.
4. As a user, I want to see when each root was last active so I can identify and remove stale folder grants.
5. As a user, I want to remove a workspace root and know that Adham will no longer access that folder until re-added.
6. As a power user, I want to open a root's project settings file (`workspace.adhamdesktop.project.json`) directly so I can fine-tune task behavior for that project.
7. As an advanced user, I want to understand exactly what permission tier is granted to each root so there are no surprises when a task tries to write or delete files.

---

## 3. Scope

### In scope — Phase 1

- Add workspace root via `tauri-plugin-dialog` native folder picker
- Permission tier assignment: `read`, `write`, `destructive` per root
- Remove workspace root (with confirmation dialog)
- Root alias (user-friendly display name, defaults to folder name)
- Last-used timestamp display per root
- Per-root project settings file detection and open-in-editor action
- Workspace history (recently removed roots, re-add in one click)
- Config persistence to `config/workspaces.json` via `tauri-plugin-store`
- `tauri-plugin-fs` allowlist update on root add/remove
- `workspace.store.ts` Zustand store kept in sync with roots list
- `WorkspaceRootPicker.tsx` component (already stubbed in monorepo) — fully implemented here
- `TrustBadge.tsx` component (already stubbed) — implemented here
- StatusBar workspace badge — shows active root count

### Out of scope — deferred

- Per-root MCP server overrides (Phase 2)
- Workspace-level model overrides (Phase 2 — inherits from FEAT-009 default)
- Organisation-level workspace root policies and admin allowlists (Phase 7 Enterprise)
- Cloud sync or remote workspace roots (Phase 6)
- Workspace root sharing across seats (Phase 7)
- Sensitive path detection and auto-blocking (Phase 3 — flagged in `14-known-unknowns.md`)
- File operation audit log viewer (Phase 3)
- Rollback / operation journal UI (Phase 3)

---

## 4. Architecture — Where Each Part Lives

```
UI Layer                        Rust (crates/file-service)       Config
──────────────────────────      ──────────────────────────────   ──────────────────────────
WorkspaceView.tsx               workspace.rs                     config/workspaces.json
WorkspaceRootCard.tsx           - select_root()                  (tauri-plugin-store)
WorkspaceRootPicker.tsx         - add_root()                     workspace.adhamdesktop
AddRootDialog.tsx               - remove_root()                    .project.json (per-root)
RemoveRootDialog.tsx            - list_roots()
TrustBadge.tsx                  operations.rs
useWorkspace.ts (hook)          - atomic read/write/staging
workspace.store.ts (Zustand)    audit.rs
                                - per-operation audit log
──────────────────────────      ──────────────────────────────
Tauri Commands                  tauri-plugin-fs
workspace.rs (commands/)        - path allowlist (scoped per root)
- workspace_select_root         tauri-plugin-dialog
- workspace_add_root            - folder picker
- workspace_remove_root
- workspace_list_roots
- workspace_update_root
```

**Critical boundary rule (confirmed from `tech-stack-decision.md`):** All file-system path validation, allowlist enforcement, and atomic write staging live in the `crates/file-service` Rust crate. The UI and FastAPI layer never receive raw filesystem paths they have not been given by the Rust layer first. The FastAPI orchestrator requests file operations via Tauri commands — it never holds or constructs paths independently.

---

## 5. Permission Tier Model

Confirmed from `08-files-folders-and-permissions.md`. Each workspace root carries one of four tiers. The settings surface exposes three of them (none is implicit — adding a root always assigns a real tier):

| Tier | Label in UI | What Adham can do | Risk level |
|---|---|---|---|
| `none` | — | No access (implicit when root is removed) | — |
| `read` | Read only | List directories, read file contents | Low |
| `write` | Read & write | All reads + create, edit, rename files | Medium |
| `destructive` | Full access | All writes + delete and bulk-move | High — requires explicit confirmation on add |

**Default tier on add:** `write`. The user can downgrade to `read` or upgrade to `destructive` during the add flow. Destructive tier shows an explicit warning in the add dialog before confirmation.

**Tier enforcement is dual-layered:**
1. `tauri-plugin-fs` capability allowlist — enforced by the Tauri Rust core, not bypassable from the UI
2. `crates/file-service` pre-operation tier check — validates the requested operation matches the root's stored tier before executing

Both layers must agree. A tier downgrade in settings immediately updates both the config store and the active `tauri-plugin-fs` allowlist scope for that root path.

---

## 6. IPC Contracts

### Tauri Commands — `packages/ipc-types/src/commands/workspace.ts`

The monorepo already stubs `WorkspaceRoot` and `SelectRootArgs` in this file. This spec completes and finalises those types.

```typescript
// packages/ipc-types/src/commands/workspace.ts

export type PermissionTier = "read" | "write" | "destructive";

export type RootStatus = "active" | "inactive" | "error";

export interface WorkspaceRoot {
  id: string;                    // UUID, assigned at add time
  path: string;                  // Absolute path, as returned by OS dialog
  alias: string;                 // User-defined label, defaults to folder basename
  tier: PermissionTier;
  status: RootStatus;
  added_at: string;              // ISO 8601
  last_used_at: string | null;   // ISO 8601, null if never used in a task
  project_config_exists: boolean; // true if workspace.adhamdesktop.project.json found
  error_message: string | null;  // Non-null if status === "error" (e.g. path no longer exists)
}

export interface AddRootArgs {
  path: string;
  alias: string | null;          // null → use folder basename
  tier: PermissionTier;
}

export interface UpdateRootArgs {
  id: string;
  alias?: string;
  tier?: PermissionTier;
}

export interface SelectRootResult {
  path: string;                  // Path chosen in dialog
  suggested_alias: string;       // Folder basename
  project_config_exists: boolean;
  tier_suggestion: PermissionTier; // "write" default, may be "read" if path looks sensitive
}
```

```typescript
// Tauri command signatures (implemented in apps/desktop/src-tauri/commands/workspace.rs)

// Open native folder picker — returns chosen path or null if cancelled
invoke<SelectRootResult | null>("workspace_select_root", { initial_path?: string })

// Add a root to the active set — updates fs allowlist and config
invoke<WorkspaceRoot>("workspace_add_root", { args: AddRootArgs })

// Remove a root — removes from fs allowlist and config, adds to history
invoke<void>("workspace_remove_root", { id: string })

// List all active roots
invoke<WorkspaceRoot[]>("workspace_list_roots")

// Update alias or tier for an existing root
invoke<WorkspaceRoot>("workspace_update_root", { args: UpdateRootArgs })

// List recently removed roots (history)
invoke<WorkspaceRoot[]>("workspace_list_history", { limit?: number }) // default 10

// Re-add a root from history
invoke<WorkspaceRoot>("workspace_restore_root", { id: string, tier?: PermissionTier })

// Open project config file in system default editor
invoke<void>("workspace_open_project_config", { root_id: string })
```

### No new FastAPI endpoints required for Phase 1

The FastAPI orchestrator reads active roots at task-start via `invoke("workspace_list_roots")` through its Tauri reverse-call mechanism. It does not need a dedicated HTTP endpoint for workspace state — the source of truth is the Rust layer.

---

## 7. Config Schema — `config/workspaces.json`

Persisted via `tauri-plugin-store`. This file is **non-sensitive** (no secrets, only paths and metadata).

```json
{
  "schema_version": 1,
  "active_roots": [
    {
      "id": "uuid-v4",
      "path": "/Users/ilyass/Projects/InopsioWork",
      "alias": "InopsioWork",
      "tier": "write",
      "status": "active",
      "added_at": "2026-05-04T18:00:00Z",
      "last_used_at": "2026-05-04T19:30:00Z",
      "project_config_exists": true,
      "error_message": null
    }
  ],
  "history": [
    {
      "id": "uuid-v4-old",
      "path": "/Users/ilyass/Downloads/TempWork",
      "alias": "TempWork",
      "tier": "read",
      "status": "inactive",
      "added_at": "2026-04-10T10:00:00Z",
      "last_used_at": "2026-04-12T14:00:00Z",
      "project_config_exists": false,
      "error_message": null
    }
  ]
}
```

**Config schema update required in `07-config-schema.md`:** The `workspaces` config file is referenced in `tech-stack-decision.md` (§7 Data Layer) but its schema is not formally documented in `07-config-schema.md`. This spec constitutes the canonical schema definition. It must be back-filled into `07-config-schema.md` before Phase 1 exits.

---

## 8. `tauri-plugin-fs` Allowlist Integration

The `tauri-plugin-fs` plugin enforces path-level access control at the OS level. When a workspace root is added or its tier changes, the Rust layer must update the plugin's runtime allowlist.

**Current capability manifest** (`apps/desktop/src-tauri/capabilities/main-window.json`) includes `fs:read-files` and `fs:read-dirs` as static grants. Workspace roots require **dynamic scoping** — paths are user-chosen at runtime and cannot be hardcoded.

### Dynamic Allowlist Pattern (Rust)

```rust
// apps/desktop/src-tauri/commands/workspace.rs

use tauri_plugin_fs::FsExt;

#[tauri::command]
pub async fn workspace_add_root(
    app: tauri::AppHandle,
    state: tauri::State<'_, AppState>,
    args: AddRootArgs,
) -> Result<WorkspaceRoot, AppError> {
    // 1. Validate path exists and is a directory
    // 2. Assign UUID, resolve alias
    // 3. Register path in tauri-plugin-fs scope for the main window
    let scope = app.fs_scope();
    match args.tier {
        PermissionTier::Read => {
            scope.allow_directory(&args.path, true)?; // recursive read
        }
        PermissionTier::Write | PermissionTier::Destructive => {
            scope.allow_directory(&args.path, true)?;
        }
    }
    // 4. Persist to config/workspaces.json via tauri-plugin-store
    // 5. Notify workspace.store via Tauri event
    // 6. Return WorkspaceRoot
}

#[tauri::command]
pub async fn workspace_remove_root(
    app: tauri::AppHandle,
    state: tauri::State<'_, AppState>,
    id: String,
) -> Result<(), AppError> {
    // 1. Look up root by ID
    // 2. Revoke fs scope for this path
    let scope = app.fs_scope();
    scope.forbid_directory(&root.path, true);
    // 3. Move to history in config
    // 4. Emit workspace_root_removed event to UI
}
```

**Important:** `tauri-plugin-fs` scope changes take effect immediately. After `workspace_remove_root`, any pending file operations on that path will fail with a permission error at the plugin level — this is the intended behavior.

---

## 9. `workspace.store.ts` Zustand Store

The Zustand store is the UI's in-memory view of workspace state, kept in sync with the Rust layer via Tauri events.

```typescript
// apps/desktop/src/stores/workspace.store.ts

import { create } from 'zustand'
import { WorkspaceRoot } from '@adham-desktop/ipc-types'
import { invoke } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'

interface WorkspaceState {
  roots: WorkspaceRoot[]
  history: WorkspaceRoot[]
  isLoading: boolean
  activeRootId: string | null     // The root currently "in focus" for task context

  // Actions
  loadRoots: () => Promise<void>
  addRoot: (args: AddRootArgs) => Promise<WorkspaceRoot>
  removeRoot: (id: string) => Promise<void>
  updateRoot: (args: UpdateRootArgs) => Promise<WorkspaceRoot>
  restoreRoot: (id: string, tier?: PermissionTier) => Promise<WorkspaceRoot>
  setActiveRoot: (id: string | null) => void
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  roots: [],
  history: [],
  isLoading: false,
  activeRootId: null,

  loadRoots: async () => {
    set({ isLoading: true })
    const [roots, history] = await Promise.all([
      invoke<WorkspaceRoot[]>('workspace_list_roots'),
      invoke<WorkspaceRoot[]>('workspace_list_history', { limit: 10 }),
    ])
    set({ roots, history, isLoading: false })
  },

  // ... other actions
}))

// Event listener — set up in App.tsx on mount
// listen<WorkspaceRoot>('workspace_root_added', (e) => { ... })
// listen<string>('workspace_root_removed', (e) => { ... })
// listen<WorkspaceRoot>('workspace_root_updated', (e) => { ... })
```

**Event-driven sync rule:** The Rust layer emits Tauri events (`workspace_root_added`, `workspace_root_removed`, `workspace_root_updated`) whenever workspace state changes — including changes triggered by the orchestrator (e.g., `last_used_at` update after a task). The Zustand store subscribes to these events on mount so the UI stays in sync without polling.

---

## 10. UI Component Specification

### 10.1 Route

`settings/workspace` — accessible from `SettingsShell.tsx` sidebar nav item **Workspace** with a `folder-open` Lucide icon.

### 10.2 Page Layout — `WorkspaceView.tsx`

```
Workspace
Manage the folders Adham can access during tasks.

┌─────────────────────────────────────────────────────────────────┐
│  Active Folders                              [+ Add folder]      │
│                                                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  📁 InopsioWork                      Read & write  ●       │  │
│  │  /Users/ilyass/Projects/InopsioWork                       │  │
│  │  Last used 2 hours ago · Project settings found  [Open ›] │  │
│  │                                   [Change tier] [Remove]  │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  📁 Reports2026                      Read only  ●          │  │
│  │  /Users/ilyass/Documents/Reports2026                       │  │
│  │  Last used 3 days ago                                      │  │
│  │                                   [Change tier] [Remove]  │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
│  No access to files outside these folders.                      │
└─────────────────────────────────────────────────────────────────┘

Recent Folders
Folders you previously granted access to.

  📁 TempWork   /Users/ilyass/Downloads/TempWork   Removed 3 weeks ago   [Re-add]
```

**Layout rules:**
- Active roots use card layout, single column, no colored side borders (design anti-pattern)
- Tier badge uses `TrustBadge.tsx` — teal for write, muted for read, warning-amber for destructive
- "No access to files outside these folders" note shown when at least one root is active
- Empty state (no active roots): animated folder icon + "Add your first folder" CTA — not a blank section
- History section is hidden if empty

### 10.3 `WorkspaceRootCard.tsx`

```typescript
interface WorkspaceRootCardProps {
  root: WorkspaceRoot
  onChangeTier: (id: string, tier: PermissionTier) => void
  onRemove: (id: string) => void
  onOpenProjectConfig: (id: string) => void
}
```

**Card states:**

| State | Visual indicator |
|---|---|
| `active`, path exists | Teal status dot, full opacity |
| `active`, path missing | Warning icon, amber text "Folder not found — moved or deleted" |
| `error` | Error icon, red-tinted card background via `--color-error-highlight` |
| Destructive tier | Amber `TrustBadge` + small ⚠ inline note "Delete operations enabled" |

**Tier change flow:** Clicking "Change tier" opens an inline dropdown (not a dialog) with the three tier options. Selecting destructive shows a one-step inline confirmation: "Enable delete operations for this folder? [Confirm]". Any other tier change is applied immediately.

**"Project settings found" link:** Shown only when `project_config_exists === true`. Clicking "Open ›" calls `workspace_open_project_config` which triggers `tauri-plugin-shell` to open the file in the system default JSON/text editor.

### 10.4 `AddRootDialog.tsx`

Triggered by "+ Add folder" button. Opens a dialog (not full-page navigation).

**Flow — two steps:**

**Step 1: Choose folder**
```
Add a folder
Choose a folder that Adham can access during tasks.

  [Browse…]   or drag a folder here

  Selected: /Users/ilyass/Projects/InopsioWork
  Folder name: InopsioWork

  Alias (optional)
  [InopsioWork                    ]
  A short name shown in the sidebar and task views.
```

"Browse…" calls `invoke("workspace_select_root")` which opens the native OS folder picker via `tauri-plugin-dialog`. The returned `SelectRootResult` pre-fills the path and alias fields.

**Step 2: Choose access level**
```
  What can Adham do in this folder?

  ○ Read only
    Browse files and folders. No changes.

  ● Read & write  (recommended)
    Create, edit, and rename files. Cannot delete.

  ○ Full access
    Read & write, plus delete and reorganise files.
    ⚠ Adham can permanently delete files in this folder.

  [Cancel]   [Add folder]
```

- Default selection: `write`
- Selecting `destructive` shows the amber warning note below the option — not a separate step
- "Add folder" is disabled if no path is selected
- After successful add: dialog closes, new card appears in the list with a brief highlight animation

### 10.5 `RemoveRootDialog.tsx`

Confirms root removal. Always shown — never remove on a single click.

```
Remove InopsioWork?

Adham will no longer access files in:
/Users/ilyass/Projects/InopsioWork

Any tasks that need this folder will fail until you re-add it.
The folder itself will not be deleted.

[Cancel]   [Remove folder]
```

After removal: card disappears from active list with a slide-out animation, entry appears in Recent Folders section.

### 10.6 `TrustBadge.tsx`

Reusable badge used on workspace cards, the StatusBar, and eventually `PermissionsView` (FEAT-006).

```typescript
interface TrustBadgeProps {
  tier: PermissionTier
  size?: "sm" | "md"
  showIcon?: boolean
}
```

| Tier | Label | Color token | Icon |
|---|---|---|---|
| `read` | Read only | `--color-text-muted` (muted neutral) | `eye` |
| `write` | Read & write | `--color-primary` (teal) | `pencil` |
| `destructive` | Full access | `--color-warning` (amber) | `triangle-alert` |

### 10.7 `WorkspaceRootPicker.tsx`

A compact inline version of the folder picker — used in task-start flows (Cowork surface) and the Command Palette, not just settings. It wraps the `workspace_select_root` command and shows a styled trigger button.

```typescript
interface WorkspaceRootPickerProps {
  onSelect: (root: WorkspaceRoot) => void
  label?: string          // Defaults to "Choose folder"
  currentRootId?: string  // If set, shows current root name
}
```

This component is explicitly listed in the monorepo `WorkspaceRootPicker.tsx` stub and is the shared component used in both settings and surface-level task context.

---

## 11. `useWorkspace.ts` Hook Specification

```typescript
// apps/desktop/src/surfaces/settings/hooks/useWorkspace.ts

export interface UseWorkspaceReturn {
  roots: WorkspaceRoot[]
  history: WorkspaceRoot[]
  isLoading: boolean

  // Actions
  openFolderPicker: (initialPath?: string) => Promise<SelectRootResult | null>
  addRoot: (args: AddRootArgs) => Promise<WorkspaceRoot>
  removeRoot: (id: string) => Promise<void>
  changeTier: (id: string, tier: PermissionTier) => Promise<WorkspaceRoot>
  updateAlias: (id: string, alias: string) => Promise<WorkspaceRoot>
  restoreFromHistory: (id: string, tier?: PermissionTier) => Promise<WorkspaceRoot>
  openProjectConfig: (rootId: string) => Promise<void>
  refreshRoots: () => Promise<void>
}
```

**Load sequence on mount:**
1. Call `invoke("workspace_list_roots")` and `invoke("workspace_list_history")` in parallel
2. Populate `workspace.store.ts` Zustand store
3. Register event listeners for `workspace_root_added`, `workspace_root_removed`, `workspace_root_updated`
4. Set `isLoading: false`

**Path-not-found handling:** On load, any root with a path that no longer exists on disk should be marked `status: "error"`. The Rust command returns `error_message: "Path not found"` for these cases. The UI shows an inline warning on the card — it does not auto-remove the root, because the folder may be on an unmounted external drive or a temporarily disconnected network location.

---

## 12. StatusBar Integration

The `StatusBar.tsx` component shows a compact workspace indicator. When at least one root is active, it shows:

```
📁 2 folders  [Write + Read]
```

- Clicking the indicator navigates to `settings/workspace`
- If zero roots are configured, shows: `📁 No workspace set` in `--color-text-muted`
- Uses `TrustBadge` in `sm` size for the highest-tier badge across all active roots

This is a read-only display — no inline management from the StatusBar.

---

## 13. Orchestrator Integration

The FastAPI orchestrator reads the active workspace roots at the start of every task that requires file access. It does this via a Tauri reverse call, not via a direct HTTP endpoint.

```python
# services/orchestrator/services/orchestrator.py

async def get_active_workspace_roots() -> list[WorkspaceRoot]:
    """
    Fetches active workspace roots from the Rust layer via Tauri reverse call.
    Called at task-start when the task plan includes any file operation.
    Returns only roots with status 'active'.
    """
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            f"http://127.0.0.1:{TAURI_IPC_PORT}/invoke",
            json={"cmd": "workspace_list_roots"}
        )
        roots = resp.json()
        return [r for r in roots if r["status"] == "active"]
```

If `get_active_workspace_roots()` returns an empty list and the task plan requires file writes, the orchestrator emits:

```json
{
  "type": "error",
  "code": "NO_WORKSPACE_ROOT",
  "message": "No folder is set for this task. Go to Settings → Workspace to add one.",
  "action": { "label": "Open Workspace Settings", "route": "settings/workspace" }
}
```

The `last_used_at` timestamp on each root is updated by the `crates/file-service` after any successful file operation. This write goes through `workspace_update_root` (Tauri command) — the orchestrator does not write directly to `config/workspaces.json`.

---

## 14. Error States

| Error | Where shown | Recovery action |
|---|---|---|
| `PATH_NOT_FOUND` | Card warning banner | "The folder may have moved or been deleted." — [Remove] or [Locate…] |
| `PERMISSION_DENIED` (OS-level) | Inline on card | "macOS denied access to this folder. Check System Settings → Privacy → Files." with link |
| `FS_SCOPE_UPDATE_FAILED` | Toast + card error state | "Could not update file access. Try removing and re-adding the folder." |
| `NO_WORKSPACE_ROOT` (at task time) | Error event in task stream | Action link to `settings/workspace` |
| Dialog picker cancelled | Silent — dialog closes, no error | — |
| Add duplicate path | Inline validation in dialog | "This folder is already in your workspace." — [Go to existing] |
| Alias too long (>64 chars) | Inline validation in dialog | Truncated preview shown |

---

## 15. Config Schema Update Required

This spec defines the canonical `config/workspaces.json` schema (see §7). The following updates must be applied to `07-config-schema.md` before Phase 1 exits:

1. Add `workspaces` as a separate config file entry (it is not part of `user.json`)
2. Document the `WorkspaceRoot` object shape and all fields
3. Document the `active_roots` and `history` arrays
4. Note that `tauri-plugin-fs` dynamic scope is the enforcement mechanism, not a field in this file

---

## 16. Phase 1 Delivery Checklist

### Rust — `crates/file-service` + `commands/workspace.rs`

- [ ] `workspace_select_root` — opens native folder picker via `tauri-plugin-dialog`, returns `SelectRootResult`
- [ ] `workspace_add_root` — validates path, assigns UUID, updates `tauri-plugin-fs` scope, persists to config, emits event
- [ ] `workspace_remove_root` — revokes `tauri-plugin-fs` scope, moves to history, emits event
- [ ] `workspace_list_roots` — returns all active roots from config
- [ ] `workspace_list_history` — returns recently removed roots, up to limit
- [ ] `workspace_update_root` — updates alias or tier, re-scopes `tauri-plugin-fs` if tier changed
- [ ] `workspace_restore_root` — moves history entry back to active, re-scopes `tauri-plugin-fs`
- [ ] `workspace_open_project_config` — opens `workspace.adhamdesktop.project.json` in system editor via `tauri-plugin-shell`
- [ ] `tauri-plugin-fs` dynamic scope (allow/forbid directory) working on macOS arm64, x86_64, Windows x64
- [ ] `crates/file-service/workspace.rs` — `WorkspaceRoot` struct, CRUD in config store
- [ ] Tauri events emitted: `workspace_root_added`, `workspace_root_removed`, `workspace_root_updated`
- [ ] Path-not-found detection on `workspace_list_roots` (sets `status: error`)
- [ ] `last_used_at` updated by file-service after successful operation

### UI — `apps/desktop/src/surfaces/settings`

- [ ] `settings/workspace` route registered in TanStack Router
- [ ] `WorkspaceView.tsx` renders active roots list + history section + empty state
- [ ] `WorkspaceRootCard.tsx` — all 4 card states rendered correctly
- [ ] `AddRootDialog.tsx` — two-step flow: folder picker → tier selection — working
- [ ] `RemoveRootDialog.tsx` — confirmation dialog with path display
- [ ] `TrustBadge.tsx` — all three tiers, sm and md sizes
- [ ] `WorkspaceRootPicker.tsx` — standalone component for use in Cowork surface
- [ ] `useWorkspace.ts` hook — loads roots and history in parallel, registers event listeners
- [ ] `workspace.store.ts` — synced via Tauri events (not polling)
- [ ] StatusBar shows active root count and highest tier badge
- [ ] Destructive tier — amber warning note in dialog, amber badge on card
- [ ] "Folder not found" warning on card when `status === "error"`
- [ ] All interactive elements keyboard-navigable with visible focus rings
- [ ] Empty state for active roots — animated illustration + "Add your first folder" CTA

### Config Schema

- [ ] `config/workspaces.json` schema documented in `07-config-schema.md`
- [ ] `packages/ipc-types/src/commands/workspace.ts` — `WorkspaceRoot`, `AddRootArgs`, `UpdateRootArgs`, `SelectRootResult` fully typed and exported
- [ ] `packages/shared-types/src/permission.ts` — `PermissionTier` exported (shared with FastAPI Pydantic models)

### Integration

- [ ] Orchestrator reads active roots via Tauri reverse call on task-start
- [ ] `NO_WORKSPACE_ROOT` error code handled in `useTaskStream.ts` with navigation action link
- [ ] `last_used_at` updated after first successful file operation in a task

---

## 17. Open Questions

| # | Question | Owner | Target |
|---|---|---|---|
| 1 | Should a workspace root be required before the user can start a chat or Cowork task, or only before a file-write operation is attempted? Current spec: roots are optional — the orchestrator raises `NO_WORKSPACE_ROOT` only when a file operation is actually needed. Confirm with Product. | Product | Phase 1 kickoff |
| 2 | On macOS, `tauri-plugin-fs` dynamic scope calls require the path was originally opened via a security-scoped bookmark (NSOpenPanel). Does `tauri-plugin-dialog` return a security-scoped URL we can persist, or do we need to re-prompt on app restart? This is a macOS sandboxing concern — verify in Phase 0 verification 10.1. | Backend | Phase 0 |
| 3 | Should "destructive" tier be unavailable until the user has run at least one `write` task, to reduce accidental grant? Or always available from first add? | Design + Product | Phase 1 kickoff |
| 4 | Sensitive path detection (flagged in `14-known-unknowns.md`) — should Phase 1 include a basic blocklist (e.g., warn if user selects `~/.ssh`, `~/Library/Keychains`)? Or defer fully to Phase 3? | Security | Phase 1 kickoff |
| 5 | History retention: how many removed roots should we keep, and for how long? Current spec: 10 most recent, no time expiry. Confirm. | Product | Phase 1 |
