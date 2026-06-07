# Tech Stack Decision: Tauri v2 + FastAPI + Rust + Vite/React/TypeScript

**Document type:** Architecture Decision Record (ADR)
**Status:** Accepted
**Phase:** Phase 0 — Foundation
**Replaces:** `desktop-build-with.md` (Electron hypothesis)

---

## Executive Summary

This document formally records the technology stack decision for the Adham Desktop clone project. The chosen stack is **Tauri v2** (desktop shell) + **Rust** (native backend services) + **FastAPI / Python** (orchestration sidecar) + **Vite + React + TypeScript** (UI layer). This stack is preferred over an Electron + Node.js baseline because it provides native multi-process isolation, a built-in capability-based permission model, significantly lower memory and binary footprint, and a Rust-native foundation that aligns with the security and trust requirements documented across the project's architecture files.

**Next.js is explicitly rejected** as the UI framework for this project. The rationale is detailed in section 5.

---

## 1. Decision Context

The project spec requires a desktop-native runtime that:

- Runs as a **multi-process architecture** with a host process, UI process, and supervised worker processes for orchestration, tool execution, previews, and file export
- Enforces **explicit permission and trust controls** before any sensitive local action (file writes, command execution, credential access, screen control)
- Supports **MCP server lifecycle management** — spawning, supervising, and terminating local stdio-based processes
- Hosts **live preview panes** for coding sessions and artifact rendering
- Manages **secure keychain storage** for extension configuration secrets
- Ships on **macOS and Windows** with minimal installer size

The original project file (`desktop-build-with.md`) identified Electron as the most likely reference implementation used by Anthropic's Adham Desktop. However, for this clone, building on Electron would mean inheriting a Chromium-bundled, Node-centric architecture that works against several of the spec's core requirements — particularly around trust isolation, permission enforcement, and process supervision.

---

## 2. Stack Overview

```
┌──────────────────────────────────────────────────────────────┐
│                  DESKTOP SHELL — Tauri v2 (Rust)             │
│                                                              │
│  Windows · Menus · Tray · Updater · OS Permissions           │
│  Secure Keychain · File Dialogs · Capability Manifest        │
│  Process Supervisor · IPC Bridge                             │
└─────────────────┬───────────────────────┬────────────────────┘
                  │  Tauri Commands (IPC)  │  Sidecar spawn/supervise
                  ▼                        ▼
┌──────────────────────┐    ┌─────────────────────────────────┐
│    UI LAYER          │    │    BACKEND SERVICES              │
│                      │    │                                  │
│  Vite + React + TS   │    │  FastAPI / Python Sidecar        │
│                      │    │  — Orchestrator (TaskRun engine) │
│  Chat surface        │    │  — Model Gateway (SSE streaming) │
│  Cowork surface      │    │  — MCP Runtime Manager           │
│  Code surface        │    │  — Extension Manager             │
│  Design surface      │    │  — File & Workspace Service      │
│  Artifact panes      │    │  — Policy & Permission Service   │
│  Preview panels      │    │  — Identity & Entitlement        │
│  Settings/extensions │    │                                  │
│  Task timeline       │    │  Rust Workers (via Tauri)        │
└──────────────────────┘    │  — File I/O                      │
                            │  — Process spawning (MCP stdio)  │
                            │  — Keychain operations           │
                            │  — Crypto / hashing              │
                            │  — Platform permission checks    │
                            └─────────────────────────────────┘
```

---

## 3. Tauri v2 — Desktop Shell

### Why Tauri v2 Over Electron

| Concern | Electron | Tauri v2 | Winner |
|---|---|---|---|
| Memory footprint | ~250–500MB (full Chromium bundled) | ~5–15MB (OS WebView) | **Tauri** |
| Installer binary size | 80–150MB | 5–20MB | **Tauri** |
| Native backend language | Node.js addons (fragile) | Rust (first-class) | **Tauri** |
| Built-in permission model | None — manual IPC guards | Capability manifest (v2) | **Tauri** |
| Process isolation | Weak — one Node runtime | Multi-process by design | **Tauri** |
| IPC type safety | ipcMain/ipcRenderer (stringly typed) | Typed Tauri commands + TS bindings | **Tauri** |
| Secure keychain | `keytar` (deprecated) | `tauri-plugin-keychain` (native) | **Tauri** |
| Auto-updater | `electron-updater` (complex setup) | `tauri-plugin-updater` (native) | **Tauri** |
| MCP stdio process spawning | `child_process` (Node) | `std::process::Command` (Rust) | **Tauri** |
| macOS notarization | Manual + complex | Built into Tauri toolchain | **Tauri** |
| WebView rendering | Chromium (consistent but heavy) | WKWebView / WebView2 (OS-native) | Electron (consistency risk in Tauri) |
| Ecosystem maturity | Very mature (2013) | Mature enough (v2 stable 2024) | **Electron** |
| Extension Node.js hosting | Native (Chromium + Node) | Requires explicit sidecar | **Electron** |

**Decision rationale:** The spec explicitly requires explicit trust zones, multi-process isolation, capability-based permission enforcement, and secure secret storage. Tauri v2 provides all of these as first-class primitives. Electron requires building them manually on top of a framework that was not designed for them.

### Tauri v2 Capability Manifest

Tauri v2 introduces a `capabilities/` directory where each window or feature declares exactly which Tauri APIs it is allowed to call. This maps directly to the permission classes required by the tech spec:

```json
// src-tauri/capabilities/main-window.json
{
  "identifier": "main-window",
  "description": "Capabilities granted to the main UI window",
  "windows": ["main"],
  "permissions": [
    "fs:read-files",
    "fs:read-dirs",
    "dialog:open",
    "shell:open",
    "keychain:get"
  ]
}
```

```json
// src-tauri/capabilities/preview-window.json
{
  "identifier": "preview-window",
  "description": "Capabilities for the preview pane WebviewWindow",
  "windows": ["preview-*"],
  "permissions": [
    "fs:read-files"
  ]
}
```

This is the **only framework in the evaluated set** that enforces permission boundaries at the OS/framework level rather than relying on developer discipline.

### Required Tauri v2 Plugins

| Plugin | Purpose | Maps to spec subsystem |
|---|---|---|
| `tauri-plugin-fs` | Scoped file read/write with path allowlists | File & workspace service |
| `tauri-plugin-shell` | Spawn and supervise MCP stdio processes | Tool runtime manager |
| `tauri-plugin-keychain` | Store extension secrets in OS keychain | Secret store |
| `tauri-plugin-http` | HTTP client for FastAPI sidecar calls | Model gateway, orchestrator |
| `tauri-plugin-updater` | Auto-update delivery | Desktop shell |
| `tauri-plugin-dialog` | Native file/folder pickers | Workspace root selection |
| `tauri-plugin-notification` | System notifications for task completion | Task engine events |
| `tauri-plugin-window-state` | Persist window size/position | Desktop shell |
| `tauri-plugin-single-instance` | Prevent duplicate app launches | Desktop shell |
| `tauri-plugin-deep-link` | Handle `claude-desktop://` URL schemes | Auth redirect, extension install |
| `tauri-plugin-log` | Structured logging to file | Audit trail |
| `tauri-plugin-store` | Persistent JSON key-value store (non-sensitive) | Config, preferences |

### WebView Rendering Consistency Risk

Tauri uses the OS's built-in WebView engine — `WKWebView` on macOS and `WebView2` (Edge/Chromium) on Windows. This means rendering is not 100% identical across platforms. To mitigate:

- Target CSS features with broad WebKit + Chromium support (avoid Firefox-only features)
- Test the full UI on both platforms at each phase exit
- Avoid browser-specific APIs; use feature detection where needed
- Keep a platform parity matrix updated from Phase 1 onward

---

## 4. Rust — Native Workers

### Responsibilities Assigned to Rust (Non-Negotiable)

Rust is the Tauri core language. The following responsibilities **must live in Rust**, not in Python or the UI:

| Responsibility | Rationale |
|---|---|
| File I/O operations (reads, writes, atomic replace) | Speed, safety, temp-staging without race conditions |
| MCP stdio process spawning and supervision | `std::process::Command`, no Node.js dependency |
| OS keychain read/write | Direct OS API integration via `tauri-plugin-keychain` |
| Permission enforcement at IPC boundary | Capability manifest is Rust-enforced |
| Cryptographic operations (manifest hashing, token signing) | Rust crates: `sha2`, `hmac`, `aes-gcm` |
| Platform-specific permission checks (macOS TCC, Windows UAC) | Native OS API bindings |
| Process health monitoring for sidecars | `std::process`, `tokio` async process management |
| Config file parsing and validation | `serde_json`, `serde` — zero-copy, strongly typed |

### Responsibilities That Can Live in Python/FastAPI

| Responsibility | Rationale |
|---|---|
| Orchestration task state machine | Python is expressive for complex state logic |
| Model API calls and SSE streaming | `httpx` AsyncClient, excellent streaming support |
| MCP protocol message parsing | Python MCP SDK is available and mature |
| Extension manifest validation (business logic) | Python's flexibility suits evolving schema |
| Artifact lineage tracking | SQLAlchemy or SQLModel with SQLite |
| Scheduled task management | `APScheduler` or `rq` |
| Policy evaluation logic | Python's readability is an advantage for rules engines |

### The Rust ↔ Python Boundary Rule

> **Rust owns: OS, filesystem, processes, crypto, permissions.**
> **Python owns: business logic, orchestration, model interaction, data modeling.**

This boundary must be explicitly documented in code with architecture decision comments. Violations should be flagged in code review.

---

## 5. FastAPI — Orchestration Sidecar

### Architecture Model

FastAPI runs as a **Tauri sidecar** — a subprocess spawned and supervised by the Tauri shell, bundled into the app distribution as a compiled executable (via PyInstaller). It communicates with Tauri via local HTTP (127.0.0.1 only, random port assigned at startup) and with the UI via Server-Sent Events (SSE) for streaming responses.

```
Tauri Rust core
  → spawns FastAPI sidecar on random port (e.g. 18432)
  → passes port to UI via Tauri event or startup handshake
  → UI sends tasks to http://127.0.0.1:18432/...
  → FastAPI streams SSE responses back to UI
  → FastAPI calls Tauri commands via tauri-plugin-http for privileged ops
```

### FastAPI Service Boundaries

```
services/orchestrator/
├── routers/
│   ├── chat.py           # Conversation endpoints
│   ├── tasks.py          # TaskRun CRUD and state transitions
│   ├── tools.py          # MCP tool invocation proxy
│   ├── artifacts.py      # Artifact and GeneratedFile management
│   ├── schedules.py      # Scheduled task CRUD
│   └── extensions.py     # Extension manifest validation
├── services/
│   ├── orchestrator.py   # Core task state machine
│   ├── model_gateway.py  # Model API client with streaming
│   ├── mcp_runtime.py    # MCP server communication
│   ├── policy.py         # Trust tier evaluation
│   └── identity.py       # Session and entitlement checks
├── models/
│   ├── task_run.py       # TaskRun schema and states
│   ├── artifact.py       # Artifact and GeneratedFile schemas
│   ├── conversation.py   # Conversation and message schemas
│   └── permission.py     # PermissionGrant schema
└── main.py               # App factory, startup, shutdown
```

### Streaming Model

All model responses stream via SSE. The UI subscribes to a task's event stream:

```
GET /tasks/{task_id}/stream
→ SSE events:
   data: {"type": "planning", "step": 1, "description": "Analyzing files..."}
   data: {"type": "tool_call", "tool": "read_file", "path": "/workspace/report.docx"}
   data: {"type": "token", "content": "Here is the summary..."}
   data: {"type": "artifact", "artifact_id": "art_123", "format": "docx"}
   data: {"type": "completed", "task_id": "task_456"}
```

### PyInstaller Sidecar Build Pipeline

This is a critical production blocker that must be verified in Phase 0:

```bash
# 1. Build single-file executable
pyinstaller --onefile --name orchestrator \
  --add-data "services/orchestrator:orchestrator" \
  services/orchestrator/main.py

# 2. Reference in tauri.conf.json
# "bundle": { "externalBin": ["binaries/orchestrator"] }

# 3. Sign on macOS (required for notarization)
codesign --sign "Developer ID Application: ..." \
  --options runtime \
  src-tauri/binaries/orchestrator-aarch64-apple-darwin

# 4. Notarize with Tauri's built-in toolchain
tauri build --target universal-apple-darwin
```

**Known risk:** PyInstaller binary size is typically 30–80MB. Combined with Tauri's own binary, total installer size on macOS may reach 60–120MB. This is acceptable for a desktop AI platform but must be measured.

---

## 6. Vite + React + TypeScript — UI Layer

### Why Not Next.js (Explicit Rejection)

Next.js is rejected for this project. The reasons are architectural, not preference-based:

| Issue | Detail |
|---|---|
| SSR is useless in Tauri | Next.js's core value (server-side rendering, API routes, server components) requires a Node.js server. There is no server inside a Tauri WebView. |
| Static export loses most value | `output: 'export'` in Next.js disables SSR, API routes, image optimization, and server components — everything that makes Next.js worth using. |
| App Router incompatibility | Next.js 14+ App Router requires a Node.js runtime context for React Server Components. Tauri has no Node.js runtime in the WebView. |
| Build output fragility | Next.js static export generates `_next/` asset paths that conflict with Tauri's asset serving model and `distDir` configuration. |
| Routing model mismatch | Next.js uses file-based routing designed for multi-page web apps. This project uses a single-window SPA with tab-based surface navigation. File-based routing creates unnecessary friction. |
| Bundle size overhead | Next.js adds ~150KB+ of framework overhead for features that are entirely unused in a Tauri desktop context. |

### Why Vite + React + TypeScript

- **Officially supported by Tauri:** `create-tauri-app` generates a Vite scaffold by default. The Tauri dev server integrates with Vite HMR out of the box.
- **`tauri dev` + Vite HMR:** Changes to React components reflect instantly in the desktop window during development — no rebuild cycle.
- **`@tauri-apps/api` TypeScript bindings:** Full type safety for all Tauri commands, events, and plugin APIs.
- **SPA routing:** React Router v6 or TanStack Router handle the multi-surface navigation (Chat, Cowork, Code, Design tabs) cleanly in a single-window model.
- **Clean build output:** Vite outputs to `dist/` with predictable asset paths that Tauri's `distDir` configuration handles correctly.
- **Tree-shaking:** Only code that is actually used makes it into the bundle — critical for keeping the WebView lightweight.

### Recommended UI Libraries

| Library | Purpose | Notes |
|---|---|---|
| `react@19` | UI framework | Concurrent rendering, server actions not needed |
| `vite@6` | Build tool + dev server | Official Tauri support |
| `typescript@5` | Type safety | Strict mode enabled |
| `@tauri-apps/api@2` | Tauri IPC + plugin bindings | v2 required — do not mix with v1 |
| `@tauri-apps/plugin-fs` | File system access | |
| `@tauri-apps/plugin-dialog` | File/folder picker dialogs | |
| `@tauri-apps/plugin-shell` | Process control from UI | |
| `@tanstack/router` | Type-safe client routing | Preferred over React Router v6 for type safety |
| `@tanstack/query` | Server state, caching, SSE subscriptions | Replaces Redux for async data |
| `zustand` | Client-side UI state | Lightweight, no boilerplate |
| `tailwindcss@4` | Utility CSS | No config file in v4 |
| `lucide-react` | Icon set | Consistent, tree-shakeable |
| `cmdk` | Command palette (Cmd+K) | Used for surface switching, actions |
| `radix-ui` primitives | Accessible headless components | Dialogs, dropdowns, tooltips |
| `@xterm/xterm` | Terminal emulator | Integrated terminal in Code surface |
| `monaco-editor` | Code editor | For code surface and diff review |
| `eventsource-parser` | SSE stream parsing | For model streaming from FastAPI |

### Surface Routing Map

```typescript
// Route structure — TanStack Router
/                           → redirect to /chat
/chat                       → Chat surface
/chat/:conversationId       → Open conversation
/cowork                     → Cowork task surface
/cowork/:taskId             → Task run view
/code                       → Code workspace
/code/:sessionId            → Active coding session
/design                     → Design workspace
/design/:projectId          → Design project
/settings                   → Settings shell
/settings/extensions        → Extension manager
/settings/permissions       → Permission grants
/settings/account           → Auth + plan view
/settings/config            → MCP config editor
/schedule                   → Scheduled tasks
/schedule/:scheduleId       → Schedule detail
```

### IPC Pattern — Tauri Commands

Every call from UI to Rust or to the FastAPI sidecar follows one of two patterns:

**Pattern A — Rust command (privileged, synchronous-style):**
```typescript
import { invoke } from '@tauri-apps/api/core'

// Type-safe command call
const result = await invoke<WorkspaceRoot>('select_workspace_root', {
  initialPath: '/Users/ilyass/Projects'
})
```

**Pattern B — FastAPI sidecar (orchestration, streaming):**
```typescript
import { EventSource } from 'eventsource-parser'

// Subscribe to task event stream
const es = new EventSource(
  `http://127.0.0.1:${sidecaPort}/tasks/${taskId}/stream`
)
es.onmessage = (event) => {
  const data = JSON.parse(event.data)
  dispatch({ type: 'TASK_EVENT', payload: data })
}
```

---

## 7. Data Layer

### SQLite via SQLModel (Python)

All durable application state — conversations, task runs, artifacts, generated files, permission grants, schedules — is persisted in a local SQLite database managed by the FastAPI sidecar.

```python
# Core data model (simplified)
class TaskRun(SQLModel, table=True):
    id: str = Field(primary_key=True)
    status: TaskStatus  # created | planning | waiting_for_approval | running | paused | completed | failed | cancelled
    workspace_id: str
    objective: str
    plan_steps: JSON
    tools_invoked: JSON
    permissions_requested: JSON
    outputs: JSON
    created_at: datetime
    completed_at: Optional[datetime]

class Artifact(SQLModel, table=True):
    id: str = Field(primary_key=True)
    task_run_id: str
    artifact_type: str  # code_preview | document | chart | slide_outline | html_app
    source_prompt: str
    generation_time: datetime
    revision_number: int
    linked_file_id: Optional[str]
    preview_status: str  # provisional | approved | exported
    metadata: JSON

class GeneratedFile(SQLModel, table=True):
    id: str = Field(primary_key=True)
    artifact_id: Optional[str]
    task_run_id: str
    file_path: str
    format: str  # xlsx | pptx | docx | pdf | md | py | ...
    generation_time: datetime
    write_status: str  # staged | saved | opened | exported | failed
    lineage: JSON
```

### Config Files (Tauri Store + JSON)

Non-sensitive configuration is stored via `tauri-plugin-store` (JSON files in the OS app data directory):

| Config scope | Location | Managed by |
|---|---|---|
| Global user preferences | `{app_data}/config/user.json` | Tauri Store plugin |
| MCP server definitions | `{app_data}/config/mcp_servers.json` | Tauri Store + UI config editor |
| Extension registry | `{app_data}/extensions/registry.json` | Extension manager (Rust) |
| Workspace history | `{app_data}/config/workspaces.json` | Tauri Store plugin |
| Project settings (per project) | `{workspace}/.claudedesktop/project.json` | File service (Rust) |
| Preview config (per project) | `{workspace}/.claude/launch.json` | Preview service (Rust) |

### Secret Storage (OS Keychain Only)

All secrets — API keys, extension configuration secrets, OAuth tokens — are stored exclusively in the OS keychain via `tauri-plugin-keychain`. **No secrets are written to disk in plaintext.**

```rust
// Rust — store secret
keychain::set_password("claude-desktop", "anthropic_api_key", &api_key)?;

// Rust — retrieve secret
let api_key = keychain::get_password("claude-desktop", "anthropic_api_key")?;
```

Config files reference secrets by name only: `{ "apiKey": "$secret:anthropic_api_key" }`. The FastAPI sidecar requests secrets from Tauri via a Tauri command — it never holds secrets in memory longer than the current request.

---

## 8. MCP Runtime Architecture

### Process Model

Each MCP server runs as an isolated child process spawned by Tauri's Rust core via `tauri-plugin-shell`. The FastAPI orchestrator communicates with MCP servers over stdio through a Rust-managed IPC bridge:

```
FastAPI orchestrator
  → Tauri command: invoke_mcp_tool(server_id, tool_name, args)
    → Rust: writes JSON-RPC message to server's stdin
    → Rust: reads JSON-RPC response from server's stdout
    → Rust: returns result to FastAPI
  → FastAPI: validates result, applies policy, returns to UI stream
```

### MCP Server Lifecycle States

Each server progresses through: `discovered → configured → launching → ready → active → suspended → stopping → stopped → error`

Health checks run every 30 seconds. Crashed servers are restarted according to their `restartPolicy` (none | on-failure | always). A crashed server **never takes down the orchestrator or UI.**

### `.mcpb` Extension Node.js Dependency — Known Fork Point

`.mcpb` bundles (Anthropic's packaged extension format) are designed assuming a bundled Node.js runtime in the host, as Electron/Adham Desktop provides. Tauri ships no bundled Node.js.

**Decision (Phase 0):** The clone will handle this via an explicit Node.js sidecar strategy in Phase 5:

- If the extension's manifest specifies `runtime: "node"`, Tauri checks for a system Node.js installation first.
- If not present, it offers to download a pinned Node.js version into the app's data directory (one-time, user-consented).
- Rust then spawns the MCP server using that Node.js binary.
- Python-runtime and executable-runtime extensions have no Node.js dependency and work out of the box.

This is **not a blocker for Phase 0–4.** It must be resolved before Phase 5 exit.

---

## 9. Permission Model Implementation

### Permission Classes (Confirmed from tech spec)

| Class | Tauri mechanism | FastAPI enforcement |
|---|---|---|
| `read_local_files` | `tauri-plugin-fs` allowlist | Path validation in file service |
| `write_local_files` | `tauri-plugin-fs` allowlist + workspace root check | Pre-write approval gate |
| `execute_local_commands` | `tauri-plugin-shell` + capability manifest | Tool runtime policy check |
| `reach_external_networks` | Tauri CSP `connect-src` | Model gateway allow-list |
| `use_stored_credentials` | `tauri-plugin-keychain` explicit calls | Per-request credential fetch only |
| `open_browser_sessions` | `tauri-plugin-shell` `open` command | Extension trust tier check |
| `control_screen_and_input` | macOS: Accessibility API / Windows: UI Automation | Phase 7 only, explicit enablement |
| `install_extensions` | Rust extension manager | Manifest validation + user approval |

### Trust Tiers (Confirmed from architecture)

1. **Untrusted input zone** — prompts, pasted content, remote pages, public connector output
2. **Model planning zone** — orchestrator reasoning; can propose but not directly execute high-risk actions
3. **Controlled tool zone** — approved MCP servers with scoped permissions
4. **Sensitive local zone** — filesystem writes, credentials, browser sessions, screen control
5. **Enterprise governance zone** — org policy, extension allowlists, audit requirements

---

## 10. Phase 0 Verification Checklist

These verifications **must pass** before Phase 1 feature work begins. Each item maps to a known risk identified during architecture review.

### 10.1 Tauri v2 Capability Manifest — Permission Model Fit
- [ ] Create a test project with `tauri-plugin-fs` scoped to one directory
- [ ] Verify that a Tauri command attempting to read outside the allowed scope fails with a typed error
- [ ] Verify that capability scope can be changed at runtime via a Tauri command (for dynamic permission grants)
- [ ] Test on both macOS (arm64 + x86_64) and Windows (x64)

### 10.2 FastAPI ↔ Tauri Sidecar IPC — Streaming Latency
- [ ] Build a minimal FastAPI endpoint that streams 500 SSE tokens/second
- [ ] Consume the stream in a React component via `eventsource-parser`
- [ ] Measure end-to-end latency from token generation to UI render
- [ ] Target: < 50ms perceived render lag at 500 tokens/second
- [ ] Verify SSE stream survives a 30-second idle period (keep-alive behavior)

### 10.3 MCP stdio Process Spawning — Cross-Platform
- [ ] Spawn a real MCP server (e.g., `@modelcontextprotocol/server-filesystem`) via `tauri-plugin-shell` on macOS
- [ ] Repeat on Windows — verify stdin/stdout piping works identically
- [ ] Verify graceful termination (SIGTERM on macOS, `taskkill` on Windows)
- [ ] Verify that a crashed server does not hang the Tauri process
- [ ] Log stdout/stderr from the spawned process to `tauri-plugin-log`

### 10.4 Tauri v2 Multi-Window Preview Pane
- [ ] Open a second `WebviewWindow` pointing to `http://localhost:3001` (simulated dev server)
- [ ] Verify the main window remains responsive while the preview window loads
- [ ] Verify the preview window can be closed and reopened without memory leaks
- [ ] Confirm the preview window has a separate, more restricted capability set than the main window

### 10.5 FastAPI PyInstaller Sidecar Build
- [ ] Build a minimal FastAPI app with SQLite via PyInstaller `--onefile`
- [ ] Reference it as `externalBin` in `tauri.conf.json`
- [ ] Run `tauri build` and confirm the sidecar is embedded in the `.app` / `.exe`
- [ ] Verify the sidecar starts on app launch and stops on app quit
- [ ] Measure sidecar binary size — target < 80MB
- [ ] Test sidecar startup time — target < 2 seconds cold start
- [ ] Verify codesigning and notarization on macOS (critical for App Store / Gatekeeper)

### 10.6 Rust ↔ Python Boundary — Port Handshake
- [ ] Implement the port assignment flow: Tauri assigns a random port → spawns FastAPI → FastAPI binds to that port → sends ready signal back to Tauri
- [ ] Verify the UI receives the correct port before attempting any API calls
- [ ] Handle FastAPI startup failure gracefully (show error state in UI, not a blank screen)

### 10.7 SQLite Database Initialization
- [ ] FastAPI creates the SQLite database at `{app_data}/db/claude_desktop.db` on first launch
- [ ] Schema migrations run via Alembic on every startup
- [ ] Database is accessible to FastAPI only — not directly accessible to the UI or Rust (no direct SQLite from Rust layer in MVP)
- [ ] Verify WAL mode is enabled for concurrent read performance

### 10.8 `@tauri-apps/api` Version Lock
- [ ] Confirm `package.json` uses `@tauri-apps/api@^2` — not v1
- [ ] Confirm `Cargo.toml` uses `tauri = "2"` — not `"1"`
- [ ] Confirm all plugin crates are the v2-compatible versions
- [ ] Run `tauri info` and verify no version conflicts in the dependency tree

---

## 11. Known Open Issues (Phase 0 Entry State)

| Issue | Impact | Resolution target |
|---|---|---|
| `.mcpb` Node.js runtime dependency | Blocks Phase 5 full extension support | Phase 5 design (Node.js sidecar strategy) |
| WebView rendering consistency (WKWebView vs WebView2) | Cross-platform CSS bugs | Ongoing — platform parity matrix from Phase 1 |
| PyInstaller binary size | Installer size may exceed 100MB | Measure in Phase 0 verification; optimize with `--exclude-module` |
| FastAPI cold start latency | Slow first-launch UX | Pre-warm sidecar at app startup; show skeleton UI while waiting |
| MCP server sandboxing | Extensions run with user privileges (no OS sandbox) | Phase 5 — investigate `bubblewrap` on Linux, `sandbox-exec` on macOS |
| Computer use OS permissions (Phase 7) | macOS requires Accessibility + Screen Recording TCC permissions | Phase 7 only — not a Phase 0 concern |
| Windows code signing certificate | Required for non-scary installer on Windows | Procurement needed before V1 release |

---

## 12. Build Tool Summary

| Tool | Version | Role |
|---|---|---|
| Rust | stable (1.78+) | Tauri core, native workers |
| Tauri CLI | 2.x | Build, dev, bundle |
| Node.js | 20 LTS | Vite build toolchain only (not bundled in app) |
| Python | 3.12 | FastAPI sidecar |
| Vite | 6.x | UI build + HMR dev server |
| PyInstaller | 6.x | Sidecar binary bundling |
| Alembic | latest | SQLite schema migrations |
| cargo-audit | latest | Rust dependency vulnerability scanning |
| pip-audit | latest | Python dependency vulnerability scanning |

---

## Appendix A: What Electron Does That Tauri Doesn't (Mitigations)

| Electron capability | Tauri gap | Mitigation |
|---|---|---|
| Bundled Node.js runtime | Not bundled | Node.js sidecar for `.mcpb` extensions (Phase 5) |
| `nativeImage` API | Not available | Use `image` crate in Rust or web APIs in UI |
| `BrowserWindow` `webContents` API | Different API surface | Tauri `WebviewWindow` + `WebviewWindowBuilder` |
| Chrome DevTools Protocol | Limited | Tauri dev tools mode; use browser DevTools during development |
| `electron-store` | Not available | `tauri-plugin-store` (equivalent) |
| `node-notifier` | Not available | `tauri-plugin-notification` (equivalent) |

---

## Appendix B: Decision Authority

This ADR was derived from the following project documents:

- `15-clone-architecture.md` — multi-process architecture requirements
- `17-claude-desktop-tech-spec.md` — subsystem contracts and permission model
- `16-build-phases.md` — phased delivery plan
- `14-known-unknowns.md` — confirmed gaps and open design problems
- `desktop-build-with.md` — original Electron hypothesis (superseded by this document)

Any revision to this decision requires updating the above documents accordingly.
