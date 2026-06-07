# Feature Spec — Adham Settings: Extensions Manager

**Document type:** Feature Specification
**Feature ID:** `FEAT-002`
**Status:** Draft — Phase 2
**Surface:** `settings/extensions`
**Feeds into:** `crates/permission-engine/`, `crates/process-supervisor/`, `services/orchestrator/src/routers/extensions.py`, `apps/desktop/src/surfaces/settings/extensions/`
**Depends on:**
- IPC Contract Specs §2.5 (Extension Commands), §2.3 (Permission Commands), §3.4 (MCP Process Events)
- `FEAT-001` API Key Manager (keychain infrastructure must exist)
- `06-desktop-extensions.md`, `05-mcp-and-server-model.md`, `07-config-schema.md`
- `08-files-folders-and-permissions.md`, `10-skills-plugins-connectors.md`
- `15-clone-architecture.md`, `17-adham-desktop-tech-spec.md`

**Brand:** Al Adham — referred to in-product as **Adham**

---

## 1. Feature Summary

The Adham Extensions Manager is the settings panel through which users install, configure, enable, disable, inspect, and remove Desktop Extensions — packaged MCP server bundles that give Adham capabilities such as filesystem access, code execution, browser automation, database connectivity, and third-party service integration.

Extensions are the packaging and trust layer around MCP servers. Installing an extension installs and supervises an MCP server process; the Extension Manager is the governance layer that controls which MCP servers are active, what they are allowed to do, and under what conditions they run.

This feature covers two installation paths:
1. **Local file install** — user imports a `.mcpb` bundle from disk (developer and power user path)
2. **Manual MCP config** — user edits `mcpservers.json` directly via a built-in editor (advanced/compatibility path)

A **registry/marketplace browser** (curated extension catalog) is deferred to Phase 5.

---

## 2. What a Desktop Extension Is (Product Model)

A Desktop Extension is a `.mcpb` archive (ZIP format) containing:

```
my-extension.mcpb
├── manifest.json          ← Required — the only mandatory file
├── server/                ← Optional — bundled server code
│   ├── index.js           ←   (Node.js runtime)
│   ├── main.py            ←   (Python runtime)
│   └── ...
├── requirements.txt       ← Optional — Python deps
├── package.json           ← Optional — Node deps
└── icon.png               ← Optional — display icon (128×128)
```

The **manifest** is the contract between the extension author and Adham. It defines identity, capability declarations, configuration schema, launch behavior, permissions, and runtime requirements. Adham uses the manifest to:
- Validate the bundle before install
- Generate the configuration UI form
- Determine what permission classes the extension requires
- Assign a trust tier
- Produce the `mcpServers` runtime entry

### Supported Runtime Types

| Runtime | Entry point | Launcher | Dependency resolution |
|---|---|---|---|
| `node` | `server/index.js` or `main` in `package.json` | System Node.js or bundled Node sidecar (Phase 5) | `npm install` in bundle dir at install time |
| `python` | `server/main.py` or manifest `entry_point` | System Python 3.10+ or `uv` | `uv pip install -r requirements.txt` at install time |
| `executable` | Precompiled binary in `server/` | Direct spawn — no runtime needed | None |
| `remote` | Remote SSE or HTTP endpoint | HTTP client — no local process | None — credential-based |

---

## 3. The Manifest Schema

**File:** `manifest.json` inside the `.mcpb` archive
**Validated by:** `crates/permission-engine/src/manifest.rs` at install time

```typescript
// packages/shared-types/src/extension.ts

export interface ExtensionManifest {
  // Identity
  schema_version: 1
  id: string                          // Reverse-domain: com.publisher.extension-name
  name: string                        // Display name: "Filesystem Access"
  version: string                     // SemVer: "1.2.0"
  description: string                 // One-line description
  author: string                      // Publisher display name
  homepage_url?: string
  icon?: string                       // Relative path inside bundle: "icon.png"

  // Runtime
  runtime: ExtensionRuntimeType       // 'node' | 'python' | 'executable' | 'remote'
  entry_point: string                 // Relative path from bundle root
  min_runtime_version?: string        // e.g. "20.0.0" for Node, "3.10" for Python

  // MCP
  transport: 'stdio' | 'sse' | 'http'
  args?: string[]                     // Passed to entry_point at launch
  env?: Record<string, EnvValue>      // Static env vars or config references

  // Configuration schema — drives the install wizard form
  config?: ExtensionConfigSchema[]

  // Capabilities declared — must match permission_classes
  capabilities?: CapabilityDeclaration[]

  // Permission classes this extension requires (must be explicit)
  permission_classes: PermissionClass[]

  // Compatibility
  min_adham_version?: string          // e.g. "0.2.0"
  platforms?: ('macos' | 'windows' | 'linux')[]
}

// Config field types drive the install wizard UI
export type ExtensionConfigSchema =
  | { key: string; type: 'string'; label: string; description?: string; required?: boolean; default?: string; placeholder?: string }
  | { key: string; type: 'secret'; label: string; description?: string; required?: boolean }
  | { key: string; type: 'boolean'; label: string; description?: string; default?: boolean }
  | { key: string; type: 'filepath'; label: string; description?: string; required?: boolean; file_types?: string[] }
  | { key: string; type: 'dirpath'; label: string; description?: string; required?: boolean }
  | { key: string; type: 'url'; label: string; description?: string; required?: boolean }
  | { key: string; type: 'enum'; label: string; options: { value: string; label: string }[]; default?: string }

export type EnvValue =
  | string                            // Static value
  | { config: string }                // Reference to a config field value
  | { secret: string }                // Reference to a keychain entry

export interface CapabilityDeclaration {
  name: string                        // e.g. "read_files", "execute_commands"
  description: string                 // Human-readable: "Read files in approved workspace roots"
  risk_level: 'low' | 'medium' | 'high' | 'critical'
}
```

---

## 4. Architecture

```
┌────────────────────────────────────────────────────────────────┐
│  UI — apps/desktop/src/surfaces/settings/extensions/           │
│  ExtensionsView.tsx           (installed list + header)        │
│  ExtensionDetailPane.tsx      (side panel for selected ext)    │
│  InstallWizard.tsx            (multi-step install flow)        │
│  McpConfigEditor.tsx          (raw JSON editor — advanced)     │
│  ExtensionHealthPanel.tsx     (logs + process state)           │
│  hooks/useExtensions.ts                                        │
│  hooks/useExtensionInstall.ts                                  │
└──────────────┬─────────────────────────────────────────────────┘
               │  Tauri commands (§2.5 IPC contracts)
               │  extension_install_from_file
               │  extension_enable / disable / uninstall
               │  extension_list / extension_health
               │  permission_request (§2.3)
               ▼
┌────────────────────────────────────────────────────────────────┐
│  Rust Host — crates/permission-engine/ + crates/process-supervisor/
│                                                                │
│  manifest.rs     Validate manifest schema + hash              │
│  installer.rs    Unpack bundle, dep install, register          │
│  lifecycle.rs    Enable → Launch MCP → Supervise              │
│  grants.rs       PermissionGrant creation and persistence      │
└──────────────┬─────────────────────────────────────────────────┘
               │  Emits MCP_SERVER_STATE_CHANGED events (§3.4)
               │  Calls FastAPI /extensions/* for policy check
               ▼
┌────────────────────────────────────────────────────────────────┐
│  FastAPI — services/orchestrator/src/routers/extensions.py     │
│                                                                │
│  Extension manifest validation (business logic layer)         │
│  Extension registry (SQLite — ExtensionManifest model)        │
│  Tool catalog update on enable/disable                        │
│  Audit log for lifecycle events                               │
└────────────────────────────────────────────────────────────────┘
               │
               ▼
┌────────────────────────────────────────────────────────────────┐
│  crates/process-supervisor/                                    │
│  Spawns MCP server as child process                           │
│  Monitors health (30s ping loop)                              │
│  Applies restart_policy (none / on-failure / always)          │
│  Pipes stdout/stderr to tauri-plugin-log                      │
└────────────────────────────────────────────────────────────────┘
```

---

## 5. Extension Lifecycle

### 5.1 State Machine

```
                    ┌──────────┐
                    │discovered│  ← bundle found but not yet installed
                    └────┬─────┘
                         │ install
                    ┌────▼─────┐
                    │installed │  ← manifest validated, files extracted
                    └────┬─────┘
                         │ config wizard complete
                    ┌────▼──────┐
                    │configured │  ← config values saved, secrets in keychain
                    └────┬──────┘
                         │ user enables
                    ┌────▼──────┐
              ┌────►│  enabled  │◄──────────────────┐
              │     └────┬──────┘                   │
              │          │ process supervisor        │ restart
              │     ┌────▼──────┐                   │
              │     │  running  │  MCP server live   │
              │     └────┬──────┘                   │
              │          │ crash                     │
              │     ┌────▼──────┐                   │
              │     │   error   │───────────────────┘
              │     └────┬──────┘    (if restart_policy allows)
              │          │ too many crashes
              │     ┌────▼──────┐
              └─────│ disabled  │◄── user disables anytime
                    └────┬──────┘
                         │ uninstall
                    ┌────▼──────┐
                    │  removed  │
                    └───────────┘
```

State transitions are persisted in `extensions/registry.json` (via `tauri-plugin-store`) and mirrored to the FastAPI SQLite `extension` table for orchestrator-side queries.

### 5.2 Enable → Running Sequence

```
UI: extension_enable(extension_id)
  ↓
Rust: Load resolved runtime config from extensions/registry.json
  ↓
Rust: Retrieve all secrets from keychain (service: adham.ext.{id}, key: {config_key})
  ↓
Rust: Build spawn args:
      command: resolved_entry_point
      args: manifest.args (with config substitution)
      env: { ...static_env, ...config_env, ...secret_env }
      cwd: extension data dir
  ↓
process-supervisor: spawn child process
  ↓
process-supervisor: wait for MCP initialization_handshake (JSON-RPC initialize)
  ↓ (timeout: 10s)
Rust: emit MCP_SERVER_STATE_CHANGED { state: 'ready' }
  ↓
FastAPI: update tool catalog (GET /tools/catalog refreshes)
  ↓
UI: extension card → state: running, tools listed
```

---

## 6. Install Wizard

### 6.1 Trigger Points

- `[Import .mcpb file]` button in `ExtensionsView` header
- Drag a `.mcpb` file onto the `ExtensionsView` panel (handled via Tauri file drop)
- Deep link: `adham://install-extension?path=...` (Phase 5)

### 6.2 Wizard Steps

```
Step 1: Bundle Validation
Step 2: Extension Details + Permission Review
Step 3: Configuration
Step 4: Permission Grants
Step 5: Install Summary
```

---

#### Step 1 — Bundle Validation

```
┌─────────────────────────────────────────────────────────────┐
│  Installing extension                                  [✕]  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ⟳  Validating bundle...                                   │
│                                                             │
│  ✓  Bundle format valid (.mcpb)                            │
│  ✓  manifest.json found and parseable                       │
│  ✓  Runtime: Node.js (v20+ required)                       │
│  ✓  SHA-256: a3f2...c8d1                                   │
│  ✗  Node.js not found on this machine                       │
│     Adham will use its bundled Node runtime                 │
│                                                             │
│  [Cancel]                              [Continue]           │
└─────────────────────────────────────────────────────────────┘
```

Validation calls `extension_install_from_file` Rust command with a `dry_run: true` flag. The Rust layer:
1. Unpacks the archive to a temp directory
2. Validates `manifest.json` against the schema
3. Checks `schema_version`, required fields, and `min_adham_version`
4. Verifies SHA-256 hash of the bundle
5. Checks runtime availability
6. Returns `ExtensionManifest` or typed `AppError`

**Validation errors (hard blocks):**
- `manifest.json` missing → `EXTENSION_MANIFEST_INVALID`
- `schema_version` mismatch → `EXTENSION_MANIFEST_INVALID`
- `permission_classes` contains undeclared or unknown values → `EXTENSION_MANIFEST_INVALID`
- `min_adham_version` not satisfied → `EXTENSION_MANIFEST_INVALID`
- Bundle hash mismatch (if `expected_hash` provided) → `EXTENSION_HASH_MISMATCH`

**Validation warnings (soft — show but allow continue):**
- Runtime not found on system (will use fallback)
- `homepage_url` not present (can't verify publisher)
- `platforms` array doesn't include current OS

---

#### Step 2 — Extension Details + Permission Review

```
┌─────────────────────────────────────────────────────────────┐
│  Installing extension                              2/5  [✕] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  [icon]  Filesystem Access                    v2.1.0        │
│          by Anthropic                                       │
│          Give Adham read and write access to your files.    │
│                                                             │
│  Runtime: Node.js                                           │
│  Transport: stdio                                           │
│                                                             │
│  ──────────────────────────────────────────────────────    │
│  Permissions this extension requires                        │
│                                                             │
│  ● read_local_files         LOW RISK                       │
│    Read files in approved workspace roots                   │
│                                                             │
│  ● write_local_files        MEDIUM RISK                    │
│    Create and edit files in approved workspace roots        │
│                                                             │
│  ● execute_local_commands   HIGH RISK                      │
│    Execute shell commands within the workspace              │
│                                                             │
│  This extension can access your local filesystem.           │
│  You will choose which folders to grant access to.          │
│                                                             │
│  [Cancel]               [Back]          [Continue]          │
└─────────────────────────────────────────────────────────────┘
```

**Risk color coding:**
- `low` → `--color-success` green dot
- `medium` → `--color-warning` amber dot
- `high` → `--color-notification` red dot
- `critical` → `--color-error` maroon dot with ⚠ icon

If any capability is `critical` (e.g. `control_screen_and_input`), an additional full-width warning banner appears:

```
⚠  This extension requests critical permissions including screen control
   and input automation. Only install from sources you fully trust.
```

---

#### Step 3 — Configuration

Renders dynamically from `manifest.config[]` schema. Each field maps to a UI component:

| Config type | UI Component | Storage |
|---|---|---|
| `string` | `<Input>` with label + description | `extensions/registry.json` config block |
| `secret` | `<Input type="password">` with Show/Hide | OS Keychain: `adham.ext.{id}` / `{key}` |
| `boolean` | `<Switch>` | `extensions/registry.json` config block |
| `filepath` | `<Input>` + `[Browse]` → native file picker | `extensions/registry.json` config block |
| `dirpath` | `<Input>` + `[Browse]` → native folder picker | `extensions/registry.json` config block |
| `url` | `<Input type="url">` with validation | `extensions/registry.json` config block |
| `enum` | `<Select>` dropdown | `extensions/registry.json` config block |

```
┌─────────────────────────────────────────────────────────────┐
│  Installing extension                              3/5  [✕] │
├─────────────────────────────────────────────────────────────┤
│  Configure Filesystem Access                                │
│                                                             │
│  Working directory                                          │
│  ┌───────────────────────────────────────────┐  [Browse]   │
│  │  /Users/ilyass/Projects                   │             │
│  └───────────────────────────────────────────┘             │
│  The root folder Adham will work within.                    │
│                                                             │
│  Allow file deletion                                        │
│  ○──  (off by default)                                     │
│  Allows Adham to permanently delete files in the root.     │
│                                                             │
│  [Cancel]               [Back]          [Continue]          │
└─────────────────────────────────────────────────────────────┘
```

**Validation on Continue:**
- `required` fields must be non-empty
- `filepath` must point to an existing file
- `dirpath` must point to an existing directory (or show a `[Create folder]` option)
- `url` must parse as a valid URL with http/https scheme
- Secrets: any non-empty input is accepted — format validation not enforced (keys vary per provider)

---

#### Step 4 — Permission Grants

For each `PermissionClass` declared in the manifest, the user explicitly grants it here. This step is the runtime enforcement layer — the extension cannot use a permission it was not granted.

```
┌─────────────────────────────────────────────────────────────┐
│  Installing extension                              4/5  [✕] │
├─────────────────────────────────────────────────────────────┤
│  Review and grant permissions                               │
│  These can be revoked at any time from Settings.            │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  read_local_files                                   │   │
│  │  Read files inside: /Users/ilyass/Projects          │   │
│  │  ☑  Grant this permission                           │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  write_local_files                                  │   │
│  │  Create and edit files: /Users/ilyass/Projects      │   │
│  │  ☑  Grant this permission                           │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  execute_local_commands                    HIGH     │   │
│  │  Execute shell commands within workspace            │   │
│  │  ☐  Grant this permission  (optional — not required │   │
│  │     for basic file operations)                      │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  [Cancel]               [Back]    [Install Extension]       │
└─────────────────────────────────────────────────────────────┘
```

**Grant rules:**
- Permissions marked `required: true` in capabilities → checkbox is pre-checked and disabled. If the user refuses a required permission, `[Install Extension]` is disabled with a tooltip explaining why.
- Optional permissions → checkbox is unchecked by default (conservative posture)
- Each checked permission creates a `PermissionGrant` via `permission_request` IPC command with `extension_id` set

---

#### Step 5 — Install Summary

```
┌─────────────────────────────────────────────────────────────┐
│  Extension installed                               5/5  [✕] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ✓  Filesystem Access installed successfully                │
│                                                             │
│  Configuration saved                                        │
│  Working directory: /Users/ilyass/Projects                  │
│                                                             │
│  Permissions granted                                        │
│  ✓  read_local_files                                       │
│  ✓  write_local_files                                      │
│  ✗  execute_local_commands  (not granted)                  │
│                                                             │
│  The extension is enabled and running.                      │
│  You can manage it from Settings → Extensions.             │
│                                                             │
│                                    [Done]                   │
└─────────────────────────────────────────────────────────────┘
```

On `[Install Extension]`:
1. `extension_install_from_file` with `dry_run: false` → extracts bundle, installs deps
2. Config values saved to `extensions/registry.json`
3. Secret values saved via `keychain_set` to `adham.ext.{id}` service
4. `permission_request` for each granted permission class
5. `extension_enable` → triggers lifecycle state machine → process spawn
6. Wait for `MCP_SERVER_STATE_CHANGED { state: 'ready' }` event → show success
7. If state becomes `error` within 10s → show error with logs preview

---

## 7. `ExtensionsView.tsx` — Installed List

```
┌────────────────────────────────────────────────────────────────┐
│  Extensions                          [Import .mcpb]  [Edit config] │
│  Manage installed MCP server extensions                       │
├────────────────────────────────────────────────────────────────┤
│                                                               │
│  3 installed  ·  2 running  ·  1 disabled                     │
│                                                               │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ [icon]  Filesystem Access       v2.1.0   ● Running       │ │
│  │         by Anthropic                                     │ │
│  │         5 tools available  ·  read_local_files +2        │ │
│  │                                   [Disable]  [Configure] │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                               │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ [icon]  GitHub MCP              v1.0.2   ● Running       │ │
│  │         by GitHub Inc.                                   │ │
│  │         12 tools available  ·  reach_external_networks   │ │
│  │                                   [Disable]  [Configure] │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                               │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ [icon]  Browser Automation      v0.9.1   ○ Disabled      │ │
│  │         by Community                                     │ │
│  │         Not running  ·  execute_local_commands  HIGH     │ │
│  │                                    [Enable]  [Configure] │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                               │
└────────────────────────────────────────────────────────────────┘
```

**Status indicators:**
- `● Running` — `--color-success` filled dot — MCP process live and responding
- `● Starting` — `--color-gold` animated dot — process spawned, awaiting init
- `● Error` — `--color-error` filled dot — crashed or init failed
- `○ Disabled` — `--color-text-faint` empty dot — not running by choice
- `○ Configured` — `--color-text-muted` empty dot — installed but not yet enabled

**Selecting a card** opens `ExtensionDetailPane.tsx` as a side panel (not a separate route).

---

## 8. `ExtensionDetailPane.tsx` — Detail + Actions

Side panel, 320px wide, opens to the right of the list.

```
┌──────────────────────────────────────────┐
│  Filesystem Access              [✕]      │
│  v2.1.0  ·  by Anthropic                 │
│  ● Running since 2h ago                  │
├──────────────────────────────────────────┤
│  TOOLS (5)                               │
│  read_file         list_directory        │
│  write_file        create_directory      │
│  delete_file                             │
├──────────────────────────────────────────┤
│  PERMISSIONS                             │
│  ✓ read_local_files   /Users/ilyass/...  │
│  ✓ write_local_files  /Users/ilyass/...  │
│  ✗ execute_local_commands  (not granted) │
│                        [Manage grants]   │
├──────────────────────────────────────────┤
│  CONFIGURATION                           │
│  Working directory                       │
│  /Users/ilyass/Projects       [Edit]     │
│  Allow file deletion          ○──        │
├──────────────────────────────────────────┤
│  HEALTH                                  │
│  PID: 48291  ·  Uptime: 2h 14m           │
│  Last tool call: 3m ago                  │
│  Crashes (24h): 0                        │
│                    [View logs]           │
├──────────────────────────────────────────┤
│  DANGER ZONE                             │
│  [Disable]    [Reconfigure]    [Remove]  │
└──────────────────────────────────────────┘
```

**`[Remove]`** shows a confirmation:
```
Remove Filesystem Access?

This will stop the extension process, delete its files,
revoke its permissions, and remove its configuration.
Secrets stored in your keychain will also be deleted.

[ ] Also delete generated output files from this extension

[Cancel]                              [Remove extension]
```

Calls `extension_uninstall` with `remove_secrets: true`.

---

## 9. `ExtensionHealthPanel.tsx` — Logs View

Accessible via `[View logs]` in the detail pane. Shows a scrollable log stream for the selected extension's MCP process.

```
┌──────────────────────────────────────────────────────────────┐
│  Logs — Filesystem Access                    [Clear]  [✕]   │
│  ○ Live tail                                                 │
├──────────────────────────────────────────────────────────────┤
│  07:18:24  [INFO]  MCP server initialized                    │
│  07:18:24  [INFO]  Registered tools: read_file, write_file…  │
│  07:21:03  [INFO]  Tool call: read_file path=/Users/…       │
│  07:21:03  [DEBUG] read_file completed in 12ms              │
│  09:32:11  [INFO]  Tool call: write_file path=/Users/…      │
│  09:32:12  [INFO]  write_file completed in 34ms             │
└──────────────────────────────────────────────────────────────┘
```

Logs are sourced from `tauri-plugin-log` output filtered by `extension_id`. No log lines containing keychain service names are shown (log filter rule from FEAT-001 §11).

---

## 10. `McpConfigEditor.tsx` — Raw Config Editor

Accessible via `[Edit config]` in the `ExtensionsView` header. This is the **advanced path** for users who manage MCP servers manually or need backward compatibility with existing `adham_desktop_config.json` setups.

```
┌────────────────────────────────────────────────────────────────┐
│  MCP Configuration                  [Format]  [Reload]  [✕]   │
│  Edit mcpservers.json directly. Changes apply after Save.      │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  {                                                             │
│    "version": 1,                                               │
│    "mcpServers": {                                             │
│      "filesystem": {                                           │
│        "enabled": true,                                        │
│        "transport": "stdio",                                   │
│        "command": "npx",                                       │
│        "args": ["-y", "@modelcontextprotocol/server-filesystem",│
│                 "/Users/ilyass/Projects"],                     │
│        "restart_policy": "on-failure",                         │
│        "description": "Filesystem access for Projects folder"  │
│      }                                                         │
│    }                                                           │
│  }                                                             │
│                                                                │
├────────────────────────────────────────────────────────────────┤
│  ✓  Valid JSON  ·  2 servers defined  ·  2 enabled            │
│                                              [Cancel]  [Save]  │
└────────────────────────────────────────────────────────────────┘
```

**Save behavior:**
1. Validate JSON syntax — show inline error with line/col if malformed
2. Validate against `McpServersConfig` schema (§2.6 IPC contract)
3. Write atomically via `config_write_mcp_servers` Rust command
4. Emit `config_changed` event → process-supervisor reloads changed entries
5. Extension cards in the list update within 2 seconds

**Backward compatibility:** Plain `{ command, args, env }` entries without `enabled`, `transport`, or `restart_policy` are accepted and internally normalized to defaults (`enabled: true`, `transport: "stdio"`, `restart_policy: "on-failure"`).

---

## 11. IPC Commands Used (from `ipc-contract-specs.md` §2.5)

```typescript
// On view mount — load all installed extensions
invoke('extension_list'): Promise<ExtensionManifest[]>

// Health state for selected extension (poll every 10s when detail pane open)
invoke('extension_health', { extension_id }): Promise<ExtensionHealth>

// Install from file picker result
invoke('extension_install_from_file', { path: string }): Promise<ExtensionManifest>

// Lifecycle controls
invoke('extension_enable', { extension_id }): Promise<void>
invoke('extension_disable', { extension_id }): Promise<void>
invoke('extension_uninstall', { extension_id, remove_secrets: boolean }): Promise<void>
```

**Tauri Events consumed (from §3.4):**
```typescript
listen('MCP_SERVER_STATE_CHANGED', (event) => {
  // Update extension card status in real-time
  // Trigger health panel refresh
  // Show error banner if state === 'error'
})
```

---

## 12. FastAPI Endpoints (new — `services/orchestrator/src/routers/extensions.py`)

```
GET /extensions
→ 200 { items: ExtensionRecord[], total: number }

GET /extensions/{extension_id}
→ 200 ExtensionRecord

GET /extensions/{extension_id}/tools
→ 200 { tools: ToolCatalogEntry[] }

POST /extensions/{extension_id}/events
Body: { event: 'enabled' | 'disabled' | 'crashed' | 'removed', metadata?: object }
→ 200 { logged: true }
  (Used by Rust process-supervisor to notify orchestrator of lifecycle changes)

GET /extensions/{extension_id}/audit
Query: { limit?: number, offset?: number }
→ 200 { items: AuditEvent[], total: number }
```

```typescript
export interface ExtensionRecord {
  id: string
  manifest_id: string                   // manifest.id (reverse-domain)
  name: string
  version: string
  author: string
  lifecycle_state: ExtensionLifecycleState
  trust_tier: TrustTier
  install_source: 'local_file' | 'registry' | 'managed'
  install_date: string
  manifest_hash: string
  permission_classes: PermissionClass[]
  tool_count: number
  last_tool_call_at: string | null
  crash_count_24h: number
}

export interface AuditEvent {
  id: string
  extension_id: string
  event_type: 'installed' | 'enabled' | 'disabled' | 'crashed' | 'removed' | 'tool_called' | 'permission_granted' | 'permission_revoked'
  metadata: Record<string, unknown>
  timestamp: string
}
```

---

## 13. Config Storage Schema

### `extensions/registry.json` (via `tauri-plugin-store`)

```typescript
export interface ExtensionRegistryStore {
  [extension_id: string]: {
    manifest: ExtensionManifest            // Full manifest as validated at install time
    manifest_hash: string
    install_source: 'local_file' | 'registry' | 'managed'
    install_date: string
    bundle_path: string                    // Absolute path to extracted bundle dir
    lifecycle_state: ExtensionLifecycleState
    config: Record<string, unknown>        // Non-secret config values
    permission_grant_ids: string[]         // Links to PermissionGrant objects
    trust_tier: TrustTier
    last_health_check: string | null
    crash_count_24h: number
  }
}
```

### Keychain — Per-Extension Secrets

| Keychain service | Keychain key | Value |
|---|---|---|
| `adham.ext.{extension_id}` | `{config_key}` | Plaintext secret value |

Example for a GitHub extension with a PAT:
- Service: `adham.ext.ext_abc123`
- Key: `github_token`
- Value: `ghp_...`

On `extension_uninstall` with `remove_secrets: true`, all keychain entries under `adham.ext.{extension_id}` are deleted.

### `mcpservers.json` (via `config_write_mcp_servers` / `config_read_mcp_servers`)

Canonical MCP server runtime config. Each extension-backed server has an entry here, linked by `extension_id`. Manually defined servers have `extension_id: null`.

---

## 14. Trust Tier Assignment

Extensions are assigned a `TrustTier` at install time based on their declared `permission_classes`. The tier determines the install flow strictness and the severity of the permission review.

| Trust tier | Condition | Install behavior |
|---|---|---|
| `untrusted` | No permission classes declared, local file source | Warning: "No declared permissions — extension behavior is unverifiable" |
| `controlled_tool` | Only `read_local_files`, `reach_external_networks` | Standard wizard flow |
| `sensitive_local` | Any of: `write_local_files`, `execute_local_commands`, `use_stored_credentials`, `open_browser_sessions` | Extra confirmation step, HIGH/CRITICAL badges shown |
| `enterprise_policy` | `control_screen_and_input` or `install_extensions` | Blocked unless enterprise mode is explicitly enabled (Phase 7) |

Extensions installed from `local_file` with no publisher verification are never elevated above `sensitive_local` tier, regardless of what they declare.

---

## 15. Security Controls

| Control | Implementation |
|---|---|
| Manifest validated before any files extracted | `dry_run: true` Rust parse before disk write |
| Bundle hash verified if provided | SHA-256 check in `crates/crypto/src/hash.rs` |
| Secrets never in config files | `secret` type fields → keychain only |
| Secrets injected at spawn time only | Rust reads keychain immediately before `Command::spawn()` |
| Process runs as current user only | No privilege elevation; no `sudo` |
| Permission classes enforced at invocation | `permission-engine` checks grant before tool execution |
| Extension process output logged | `tauri-plugin-log` per-process sink, filtered |
| Extension crash isolated | `process-supervisor` catches exit; does not crash orchestrator |
| Uninstall removes secrets | `keychain_delete` for all `adham.ext.{id}` entries |
| Preview window excluded | `preview-window.json` capability: no `shell-*` commands |
| `execute_local_commands` blocked until granted | FastAPI policy check before `ToolInvokeRequest` forwarded |
| Audit trail | Every lifecycle event written to FastAPI `AuditEvent` table |

---

## 16. First-Party Built-in Extensions (Phase 2 Launch Set)

These extensions ship with Adham and are pre-validated (trust tier: `controlled_tool` or `sensitive_local`). They appear in the Extensions list with an `[Adham Built-in]` badge. Users still go through the permission grant step even for built-ins.

| Extension | Tools provided | Key permissions |
|---|---|---|
| **Filesystem** | `read_file`, `write_file`, `list_directory`, `create_directory`, `move_file` | `read_local_files`, `write_local_files` |
| **Code Runner** | `execute_code`, `run_tests`, `install_package` | `execute_local_commands`, `read_local_files` |
| **Web Fetch** | `fetch_url`, `search_web`, `screenshot_url` | `reach_external_networks` |
| **Shell** | `run_command`, `run_script` | `execute_local_commands` (HIGH — explicit grant required) |
| **Memory** | `save_note`, `recall_notes`, `clear_memory` | `write_local_files` (app data dir only) |

These are the same extension mechanism — they use `.mcpb` bundles stored in `apps/desktop/src-tauri/resources/built-in-extensions/`. The install wizard is skipped for built-ins; they are pre-configured at first launch with a simplified permission grant flow.

---

## 17. Error States and Recovery

| Error | Trigger | UI display | Recovery |
|---|---|---|---|
| `EXTENSION_MANIFEST_INVALID` | Bad schema, missing required fields | Wizard Step 1: inline list of validation failures | Fix bundle, re-import |
| `EXTENSION_HASH_MISMATCH` | Bundle tampered or corrupted | Wizard Step 1: hard block with warning | Re-download bundle |
| `EXTENSION_INSTALL_FAILED` | Dep install failure (npm/uv error) | Wizard Step 5: error with stderr output | Check runtime availability |
| `EXTENSION_RUNTIME_UNAVAILABLE` | Node/Python not found, fallback also failed | Wizard Step 1: warning with install link | Install runtime or use bundled fallback |
| `MCP_SERVER_NOT_READY` | 10s timeout waiting for init handshake | Card state: `error`, `[View logs]` shown | Check logs, retry enable |
| `MCP_TIMEOUT` | Tool call took >30s | Inline task error | Retry, or disable + re-enable extension |
| Repeated crashes | >3 crashes in 60s | Card state: `error`, restart disabled | User must manually re-enable |
| `KEYCHAIN_ACCESS_DENIED` | macOS TCC or Windows credential store denial | Banner: OS keychain access needed | Link to OS privacy settings |

---

## 18. Phase 2 Delivery Checklist

### Rust (`crates/permission-engine/`, `crates/process-supervisor/`)
- [ ] `.mcpb` archive unpack + `manifest.json` parse with schema validation
- [ ] SHA-256 bundle hash verification
- [ ] `dry_run` mode returns manifest without writing to disk
- [ ] Dep installer: `npm install` for node, `uv pip install` for python runtimes
- [ ] Spawn child process with env substitution (config values + keychain secrets)
- [ ] Process health check loop (30s ping via JSON-RPC `ping`)
- [ ] Restart policy enforcement (`none` / `on-failure` / `always`)
- [ ] `extension_uninstall` deletes all keychain entries under `adham.ext.{id}`
- [ ] `MCP_SERVER_STATE_CHANGED` emitted on every state transition

### FastAPI (`services/orchestrator/src/routers/extensions.py`)
- [ ] `GET /extensions` returns full extension list from SQLite
- [ ] `POST /extensions/{id}/events` accepts lifecycle events from Rust supervisor
- [ ] Tool catalog refreshed on `enabled` / `disabled` events
- [ ] Audit event written for every lifecycle transition
- [ ] `GET /extensions/{id}/audit` returns paginated audit log

### UI (`apps/desktop/src/surfaces/settings/extensions/`)
- [ ] `ExtensionsView.tsx` renders list with live status from `MCP_SERVER_STATE_CHANGED`
- [ ] `InstallWizard.tsx` — all 5 steps implemented
- [ ] Step 1: dry_run validation results displayed correctly
- [ ] Step 2: permission risk levels with correct color coding
- [ ] Step 3: all config field types render from manifest schema
- [ ] Step 4: `permission_request` called for each checked permission
- [ ] Step 5: success/failure states with install summary
- [ ] `ExtensionDetailPane.tsx`: tools list, permissions, config, health, danger zone
- [ ] `ExtensionHealthPanel.tsx`: live log tail from `tauri-plugin-log`
- [ ] `McpConfigEditor.tsx`: JSON edit with schema validation + atomic save
- [ ] Drag-and-drop `.mcpb` file onto Extensions view triggers wizard
- [ ] All error states from §17 handled with correct UI copy
- [ ] Built-in extensions pre-listed at first launch with simplified grant flow

### Security Review (before Phase 2 exit)
- [ ] Audit confirms no secret config values written to `registry.json` or `mcpservers.json`
- [ ] Confirm `execute_local_commands` blocked for extensions where grant was not given
- [ ] Log output confirms no keychain service/key/value appears in extension logs
- [ ] `preview-window.json` capability audit confirms no `shell-*` access

---

## 19. Open Questions

| # | Question | Owner | Target |
|---|---|---|---|
| 1 | For `node` runtime, Phase 5 bundles a Node.js sidecar. What is the exact path precedence? System Node → App data Node → Error? Need policy decision on which takes priority. | Platform | Phase 5 kickoff |
| 2 | Should the `Extensions` settings view show manually-configured `mcpservers.json` entries as cards alongside installed `.mcpb` extensions? Or keep them separate? This affects whether users see one unified list or two sections. | Design | Phase 2 kickoff |
| 3 | Dep install at install time (`npm install`, `uv pip install`) can fail for offline users. Should Adham require internet at extension install time, or should bundles always include vendored deps? | Architecture | Phase 2 kickoff |
| 4 | `execute_local_commands` is HIGH risk. Should it require a separate per-session approval even after being granted at install time (similar to how some permission managers re-prompt after X hours)? | Security | Phase 2 kickoff |
| 5 | The `manifest.id` uses reverse-domain format (`com.anthropic.filesystem`). Should Adham enforce uniqueness globally (preventing reinstall of same ID with different bundle) or allow versioned installs side by side? | Architecture | Phase 2 |
