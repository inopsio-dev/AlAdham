# IPC Contract Specifications — Host ↔ UI ↔ Workers

**Document type:** IPC Contract Specification
**Status:** Phase 0 — Foundation
**Feeds into:** `packages/ipc-types/`, `apps/desktop/src-tauri/src/commands/`, `services/orchestrator/src/routers/`
**Authority:** Supersedes informal references in `tech-stack-decision.md` §6 and `15-clone-architecture.md`

---

## Executive Summary

This document defines every typed contract crossing a process boundary in the Adham Desktop clone. There are three boundary types:

| Boundary | Transport | Direction | Defined in |
|---|---|---|---|
| **UI → Rust host** | Tauri `invoke()` commands | Bidirectional (command + result) | `packages/ipc-types/src/commands/` |
| **Rust host → UI** | Tauri `emit()` events | Unidirectional push | `packages/ipc-types/src/events/` |
| **UI → FastAPI sidecar** | HTTP REST + Server-Sent Events | Bidirectional (request + stream) | `services/orchestrator/src/routers/` |
| **Rust host → FastAPI sidecar** | Subprocess env + stdin handshake | Startup only | `apps/desktop/src-tauri/src/state/sidecar_state.rs` |
| **FastAPI → Rust host** | Tauri HTTP plugin reverse call | Privileged ops only | `apps/desktop/src-tauri/src/commands/` |

**Rule:** No subsystem may call across a trust boundary without going through one of the contracts defined here. The UI layer never calls Rust directly for business logic — it goes through commands. The FastAPI sidecar never writes to disk or the keychain directly — it calls back to Tauri commands.

---

## 1. Conventions

### 1.1 Naming

- Tauri commands: `snake_case` (Rust function name), mapped to `camelCase` in TypeScript via `@tauri-apps/api`
- Tauri events: `SCREAMING_SNAKE_CASE` string identifier
- FastAPI endpoints: `REST` — `GET /tasks/{task_id}`, `POST /chat/conversations`
- SSE event `type` fields: `snake_case` string literals

### 1.2 Error Shape

All Tauri commands return `Result<T, AppError>`. All FastAPI endpoints return either the typed payload or:

```json
{
  "error": {
    "code": "PERMISSION_DENIED",
    "message": "Write access to /Users/ilyass/Projects not granted",
    "context": { "path": "/Users/ilyass/Projects", "workspace_id": "ws_abc123" }
  }
}
```

TypeScript error codes are defined in `packages/ipc-types/src/errors.ts`.

### 1.3 ID Format

All entity IDs are `string` with a type prefix: `conv_`, `task_`, `msg_`, `art_`, `file_`, `ext_`, `perm_`, `sched_`, `ws_`. Generated as `nanoid(21)` in FastAPI at creation time.

---

## 2. Tauri Commands — UI → Rust Host

All commands are invoked from the UI layer using:

```typescript
import { invoke } from '@tauri-apps/api/core'
const result = await invoke<ReturnType>('command_name', args)
```

---

### 2.1 Keychain Commands

**File:** `packages/ipc-types/src/commands/keychain.ts`
**Rust:** `apps/desktop/src-tauri/src/commands/keychain.rs`

```typescript
// Set a secret in the OS keychain
// service: namespaced bucket (e.g. 'anthropic', 'extension:my-ext')
// key: secret identifier (e.g. 'api_key', 'oauth_token')
// value: plaintext secret — never logged, never stored to disk
invoke('keychain_set', {
  service: string,
  key: string,
  value: string,
}): Promise<void>

// Retrieve a secret — returns null if not found
invoke('keychain_get', {
  service: string,
  key: string,
}): Promise<string | null>

// Delete a secret
invoke('keychain_delete', {
  service: string,
  key: string,
}): Promise<void>

// Check whether a secret exists (does not return the value)
invoke('keychain_exists', {
  service: string,
  key: string,
}): Promise<boolean>
```

**Security constraint:** `keychain_get` is only callable from the `main` window capability. The `preview` window capability explicitly excludes all keychain commands.

---

### 2.2 Workspace Commands

**File:** `packages/ipc-types/src/commands/workspace.ts`
**Rust:** `apps/desktop/src-tauri/src/commands/workspace.rs`

```typescript
// Open a native folder picker and register the selected path as a workspace root
invoke('workspace_select_root', {
  initial_path?: string,   // optional: pre-navigate picker to this path
}): Promise<WorkspaceRoot>

// List all registered workspace roots
invoke('workspace_list_roots'): Promise<WorkspaceRoot[]>

// Remove a workspace root registration (does not delete files)
invoke('workspace_remove_root', {
  workspace_id: string,
}): Promise<void>

// Get the scoped access state for a given path
invoke('workspace_check_access', {
  path: string,
}): Promise<WorkspaceAccessResult>

export interface WorkspaceRoot {
  id: string                        // ws_{nanoid}
  path: string                      // Absolute OS path
  display_name: string              // Basename of path
  registered_at: string             // ISO 8601
  last_accessed_at: string | null
  permission_scope: 'read' | 'read_write'
}

export interface WorkspaceAccessResult {
  path: string
  workspace_id: string | null       // null if path not under any registered root
  allowed: boolean
  scope: 'read' | 'read_write' | 'none'
}
```

---

### 2.3 Permission Commands

**File:** `packages/ipc-types/src/commands/permissions.ts`
**Rust:** `apps/desktop/src-tauri/src/commands/permissions.rs`

```typescript
// Request a permission grant — may show a native approval prompt to the user
invoke('permission_request', {
  class: PermissionClass,
  resource: string,          // e.g. file path, URL, tool name
  reason: string,            // Human-readable justification shown in prompt
  task_id?: string,          // Associate request with a TaskRun if applicable
  extension_id?: string,     // Associate request with an extension if applicable
}): Promise<PermissionGrant>

// List all active permission grants
invoke('permission_list_grants'): Promise<PermissionGrant[]>

// Revoke a previously granted permission
invoke('permission_revoke', {
  grant_id: string,
}): Promise<void>

// Check whether a permission is already granted (no UI prompt)
invoke('permission_check', {
  class: PermissionClass,
  resource: string,
}): Promise<PermissionCheckResult>

export type PermissionClass =
  | 'read_local_files'
  | 'write_local_files'
  | 'execute_local_commands'
  | 'reach_external_networks'
  | 'use_stored_credentials'
  | 'open_browser_sessions'
  | 'control_screen_and_input'
  | 'install_extensions'

export interface PermissionGrant {
  id: string                         // perm_{nanoid}
  class: PermissionClass
  resource: string
  granted_at: string                 // ISO 8601
  expires_at: string | null          // null = session-scoped
  granted_by: 'user' | 'org_policy'
  task_id: string | null
  extension_id: string | null
  workspace_id: string | null
}

export interface PermissionCheckResult {
  granted: boolean
  grant_id: string | null
  scope: 'session' | 'persistent' | 'org_policy' | null
}
```

---

### 2.4 Sidecar Commands

**File:** `packages/ipc-types/src/commands/sidecar.ts`
**Rust:** `apps/desktop/src-tauri/src/commands/sidecar.rs`

```typescript
// Get current sidecar status and port
invoke('sidecar_status'): Promise<SidecarStatus>

// Manually restart the sidecar (e.g. after config change)
invoke('sidecar_restart'): Promise<SidecarStatus>

// Get the sidecar base URL for direct API calls
invoke('sidecar_base_url'): Promise<string>  // e.g. "http://127.0.0.1:18432"

export type SidecarHealth = 'starting' | 'ready' | 'degraded' | 'crashed' | 'stopped'

export interface SidecarStatus {
  health: SidecarHealth
  port: number | null
  pid: number | null
  started_at: string | null           // ISO 8601
  last_health_check_at: string | null
  error: string | null                // Set when health === 'crashed' | 'degraded'
}
```

---

### 2.5 Extension Commands

**File:** `packages/ipc-types/src/commands/extensions.ts`
**Rust:** `apps/desktop/src-tauri/src/commands/extensions.rs`

```typescript
// Install a .mcpb extension from a local file path
invoke('extension_install_from_file', {
  path: string,                       // Absolute path to .mcpb bundle
}): Promise<ExtensionManifest>

// Install from a registry URL (Phase 5+)
invoke('extension_install_from_url', {
  url: string,
  expected_hash?: string,             // SHA-256 of bundle for verification
}): Promise<ExtensionManifest>

// Enable a previously installed extension
invoke('extension_enable', {
  extension_id: string,
}): Promise<void>

// Disable an extension without removing it
invoke('extension_disable', {
  extension_id: string,
}): Promise<void>

// Uninstall and remove extension data
invoke('extension_uninstall', {
  extension_id: string,
  remove_secrets?: boolean,           // Default: false
}): Promise<void>

// List all installed extensions
invoke('extension_list'): Promise<ExtensionManifest[]>

// Get extension health
invoke('extension_health', {
  extension_id: string,
}): Promise<ExtensionHealth>

export type ExtensionLifecycleState =
  | 'discovered'
  | 'installed'
  | 'configured'
  | 'enabled'
  | 'disabled'
  | 'error'
  | 'updating'
  | 'removed'

export type ExtensionRuntimeType = 'node' | 'python' | 'executable' | 'remote'

export interface ExtensionManifest {
  id: string                          // ext_{nanoid}
  name: string
  version: string
  publisher: string
  description: string
  runtime_type: ExtensionRuntimeType
  entry_point: string
  permission_classes: PermissionClass[]
  config_schema: Record<string, unknown> | null   // JSON Schema for config UI
  install_source: 'local_file' | 'registry' | 'managed'
  install_date: string
  manifest_hash: string               // SHA-256 of manifest.json
  lifecycle_state: ExtensionLifecycleState
  trust_tier: TrustTier
}

export interface ExtensionHealth {
  extension_id: string
  state: ExtensionLifecycleState
  last_ping_at: string | null
  error: string | null
  mcp_server_id: string | null        // Links to MCP process in process-supervisor
}
```

---

### 2.6 Config Commands

**File:** `packages/ipc-types/src/commands/config.ts`
**Rust:** `apps/desktop/src-tauri/src/commands/config.rs`

```typescript
// Read a config value (non-sensitive only — secrets use keychain_get)
invoke('config_get', {
  scope: ConfigScope,
  key: string,
}): Promise<unknown | null>

// Write a config value
invoke('config_set', {
  scope: ConfigScope,
  key: string,
  value: unknown,
}): Promise<void>

// Read the full MCP servers config file (mcpservers.json)
invoke('config_read_mcp_servers'): Promise<McpServersConfig>

// Write the MCP servers config file atomically
invoke('config_write_mcp_servers', {
  config: McpServersConfig,
}): Promise<void>

export type ConfigScope = 'user' | 'project' | 'workspace_session'

export interface McpServerEntry {
  enabled: boolean
  transport: 'stdio' | 'sse' | 'http'
  command?: string
  args?: string[]
  env?: Record<string, string | { secret: string }>
  cwd?: string | null
  timeout_ms?: number
  restart_policy?: 'none' | 'on-failure' | 'always'
  description?: string
  permission_classes?: PermissionClass[]
  extension_id?: string | null
}

export interface McpServersConfig {
  version: 1
  mcpServers: Record<string, McpServerEntry>
}
```

---

## 3. Tauri Events — Rust Host → UI (Push)

Events are emitted from Rust and consumed in the UI via:

```typescript
import { listen } from '@tauri-apps/api/event'
const unlisten = await listen<EventPayload>('EVENT_NAME', (event) => { ... })
```

---

### 3.1 Sidecar Events

**File:** `packages/ipc-types/src/events/sidecar-events.ts`

```typescript
// Emitted when FastAPI sidecar is ready to accept connections
listen('SIDECAR_READY', (event: { payload: SidecarReadyPayload }) => {})
export interface SidecarReadyPayload {
  port: number
  pid: number
  started_at: string
}

// Emitted when sidecar crashes or becomes unhealthy
listen('SIDECAR_CRASHED', (event: { payload: SidecarCrashedPayload }) => {})
export interface SidecarCrashedPayload {
  exit_code: number | null
  stderr_tail: string        // Last 500 chars of stderr for troubleshooting
  crashed_at: string
}
```

---

### 3.2 Update Events

**File:** `packages/ipc-types/src/events/update-events.ts`

```typescript
listen('UPDATE_AVAILABLE', (event: { payload: UpdateAvailablePayload }) => {})
export interface UpdateAvailablePayload {
  version: string
  release_notes: string | null
  download_size_bytes: number
  published_at: string
}

listen('UPDATE_DOWNLOADED', (event: { payload: UpdateDownloadedPayload }) => {})
export interface UpdateDownloadedPayload {
  version: string
  ready_to_install: boolean
}
```

---

### 3.3 Permission Events

**File:** `packages/ipc-types/src/events/permission-events.ts`

```typescript
// Emitted when a permission prompt requires user action
// UI renders PermissionPrompt.tsx in response
listen('PERMISSION_PROMPT_REQUIRED', (event: { payload: PermissionPromptPayload }) => {})
export interface PermissionPromptPayload {
  request_id: string          // Used to correlate user response back to Rust
  class: PermissionClass
  resource: string
  reason: string
  task_id: string | null
  extension_id: string | null
}

// Emitted after user accepts or denies a permission prompt
listen('PERMISSION_RESOLVED', (event: { payload: PermissionResolvedPayload }) => {})
export interface PermissionResolvedPayload {
  request_id: string
  granted: boolean
  grant_id: string | null
}
```

---

### 3.4 MCP Process Events

**File:** `packages/ipc-types/src/events/mcp-events.ts`

```typescript
// Emitted when an MCP server changes lifecycle state
listen('MCP_SERVER_STATE_CHANGED', (event: { payload: McpServerStatePayload }) => {})
export interface McpServerStatePayload {
  server_id: string
  state: 'launching' | 'ready' | 'active' | 'suspended' | 'stopping' | 'stopped' | 'error'
  error: string | null
  changed_at: string
}
```

---

## 4. FastAPI Sidecar REST + SSE API — UI ↔ Orchestrator

Base URL: `http://127.0.0.1:{port}` — port is received via `SIDECAR_READY` event.

All endpoints require the header `X-Session-Token: {token}` where token is retrieved from keychain service `adham-desktop`, key `session_token`.

**File:** `packages/ipc-types/src/api/` — TypeScript HTTP client types
**Implementation:** `services/orchestrator/src/routers/`

---

### 4.1 Health

```
GET /health
→ 200 { status: 'ok', version: string, db: 'connected' | 'error' }
```

Used by `useSidecareHealth.ts` hook. Polled every 10 seconds.

---

### 4.2 Conversations

```
POST /chat/conversations
Body: { workspace_id: string, title?: string }
→ 201 Conversation

GET /chat/conversations
Query: { workspace_id?: string, limit?: number, offset?: number }
→ 200 { items: Conversation[], total: number }

GET /chat/conversations/{conversation_id}
→ 200 Conversation

DELETE /chat/conversations/{conversation_id}
→ 204

POST /chat/conversations/{conversation_id}/messages
Body: { content: string, attachments?: Attachment[] }
→ 201 { message_id: string }
  + SSE stream on GET /chat/conversations/{conversation_id}/stream
```

```typescript
export interface Conversation {
  id: string                          // conv_{nanoid}
  workspace_id: string
  title: string
  created_at: string
  updated_at: string
  message_count: number
  active_task_id: string | null
  artifact_ids: string[]
}

export interface Message {
  id: string                          // msg_{nanoid}
  conversation_id: string
  role: 'user' | 'assistant' | 'tool'
  content: string
  attachments: Attachment[]
  task_id: string | null
  created_at: string
}

export interface Attachment {
  type: 'file' | 'image' | 'url'
  name: string
  mime_type: string
  path?: string                       // Local path (file type)
  url?: string                        // Remote URL (url type)
  size_bytes?: number
}
```

---

### 4.3 Task Runs (Cowork / Orchestration)

```
POST /tasks
Body: CreateTaskRunRequest
→ 201 TaskRun

GET /tasks/{task_id}
→ 200 TaskRun

GET /tasks/{task_id}/stream
→ 200 text/event-stream  (SSE — see §4.6)

POST /tasks/{task_id}/approve
Body: { step_index: number, approved: boolean, comment?: string }
→ 200 TaskRun

POST /tasks/{task_id}/pause
→ 200 TaskRun

POST /tasks/{task_id}/cancel
→ 200 TaskRun

GET /tasks
Query: { workspace_id?: string, status?: TaskStatus, limit?: number }
→ 200 { items: TaskRun[], total: number }
```

```typescript
export interface CreateTaskRunRequest {
  conversation_id: string
  workspace_id: string
  objective: string
  context_files?: string[]            // Paths relative to workspace root
  permission_grants?: string[]        // Pre-approved grant IDs
}

export type TaskStatus =
  | 'created'
  | 'planning'
  | 'waiting_for_approval'
  | 'running'
  | 'paused'
  | 'completed'
  | 'failed'
  | 'cancelled'

export interface PlanStep {
  index: number
  description: string
  tool?: string
  status: 'pending' | 'running' | 'completed' | 'failed' | 'skipped'
  started_at: string | null
  completed_at: string | null
  output_summary: string | null
}

export interface TaskRun {
  id: string                          // task_{nanoid}
  conversation_id: string
  workspace_id: string
  objective: string
  status: TaskStatus
  plan_steps: PlanStep[]
  tools_invoked: string[]
  permissions_requested: PermissionClass[]
  artifact_ids: string[]
  output_file_ids: string[]
  created_at: string
  completed_at: string | null
  error: string | null
}
```

---

### 4.4 Artifacts

```
GET /artifacts/{artifact_id}
→ 200 Artifact

GET /artifacts/{artifact_id}/revisions
→ 200 ArtifactRevision[]

POST /artifacts/{artifact_id}/export
Body: { format: ExportFormat, destination_path: string }
→ 202 { export_job_id: string }

GET /artifacts
Query: { task_id?: string, conversation_id?: string, type?: ArtifactType }
→ 200 { items: Artifact[], total: number }
```

```typescript
export type ArtifactType =
  | 'code_preview'
  | 'document'
  | 'chart'
  | 'slide_outline'
  | 'html_app'
  | 'data_table'

export type ExportFormat = 'xlsx' | 'pptx' | 'docx' | 'pdf' | 'md' | 'html' | 'py' | 'ts'

export interface Artifact {
  id: string                          // art_{nanoid}
  task_id: string
  conversation_id: string
  artifact_type: ArtifactType
  title: string
  source_prompt: string
  generation_time: string
  revision_number: number
  preview_status: 'provisional' | 'approved' | 'exported'
  linked_file_id: string | null
  metadata: Record<string, unknown>
}

export interface ArtifactRevision {
  revision_number: number
  created_at: string
  diff_summary: string | null
}
```

---

### 4.5 MCP Tool Invocation Proxy

The UI does not call MCP servers directly. All tool calls go through the orchestrator's proxy endpoint which applies policy before forwarding.

```
GET /tools/catalog
→ 200 ToolCatalog

POST /tools/invoke
Body: ToolInvokeRequest
→ 200 ToolInvokeResult
  (for streaming tools, subscribe to task SSE stream instead)
```

```typescript
export interface ToolCatalogEntry {
  server_id: string
  server_name: string
  tool_name: string
  description: string
  input_schema: Record<string, unknown>  // JSON Schema
  permission_class: PermissionClass
  health: 'available' | 'unavailable' | 'degraded'
}

export interface ToolCatalog {
  servers: {
    id: string
    name: string
    state: 'ready' | 'starting' | 'error'
    tools: ToolCatalogEntry[]
  }[]
  total_tools: number
}

export interface ToolInvokeRequest {
  server_id: string
  tool_name: string
  arguments: Record<string, unknown>
  task_id?: string                    // Required if called within a task context
}

export interface ToolInvokeResult {
  success: boolean
  output: unknown
  error: string | null
  duration_ms: number
  permission_grant_id: string | null  // If a permission was checked
}
```

---

### 4.6 SSE Task Event Stream

**Endpoint:** `GET /tasks/{task_id}/stream`
**Content-Type:** `text/event-stream`
**Auth:** Same `X-Session-Token` header
**Keep-alive:** Server sends `: ping` comment every 15 seconds

The UI subscribes using `eventsource-parser` in the `useTaskStream.ts` hook.

```typescript
// Discriminated union of all possible SSE event types
export type TaskStreamEvent =
  | PlanningEvent
  | StepStartedEvent
  | ToolCallEvent
  | ToolResultEvent
  | TokenEvent
  | ArtifactCreatedEvent
  | ApprovalRequiredEvent
  | ErrorEvent
  | CompletedEvent

export interface PlanningEvent {
  type: 'planning'
  task_id: string
  step_count: number
  steps: { index: number; description: string }[]
  timestamp: string
}

export interface StepStartedEvent {
  type: 'step_started'
  task_id: string
  step_index: number
  description: string
  timestamp: string
}

export interface ToolCallEvent {
  type: 'tool_call'
  task_id: string
  step_index: number
  server_id: string
  tool_name: string
  arguments_summary: string           // Human-readable, not the raw args
  timestamp: string
}

export interface ToolResultEvent {
  type: 'tool_result'
  task_id: string
  step_index: number
  tool_name: string
  success: boolean
  output_summary: string
  duration_ms: number
  timestamp: string
}

export interface TokenEvent {
  type: 'token'
  task_id: string
  content: string                     // Streamed text fragment
  timestamp: string
}

export interface ArtifactCreatedEvent {
  type: 'artifact_created'
  task_id: string
  artifact_id: string
  artifact_type: ArtifactType
  title: string
  timestamp: string
}

export interface ApprovalRequiredEvent {
  type: 'approval_required'
  task_id: string
  step_index: number
  description: string
  risk_summary: string
  permission_class: PermissionClass
  timestamp: string
}

export interface ErrorEvent {
  type: 'error'
  task_id: string
  step_index: number | null
  error_code: string
  message: string
  recoverable: boolean
  timestamp: string
}

export interface CompletedEvent {
  type: 'completed'
  task_id: string
  status: 'completed' | 'failed' | 'cancelled'
  artifact_ids: string[]
  output_file_ids: string[]
  duration_ms: number
  timestamp: string
}
```

---

## 5. Sidecar Startup Handshake — Rust ↔ FastAPI

This is the bootstrap contract between the Tauri host and the FastAPI sidecar. It is not HTTP — it uses process stdout.

**Sequence:**

```
Tauri (Rust)                             FastAPI (Python)
    │                                         │
    │── spawn(orchestrator, env={             │
    │     SIDECAR_PORT=18432,                 │
    │     SIDECAR_SECRET=<32-byte-hex>,       │
    │     LOG_LEVEL=info,                     │
    │     ANTHROPIC_API_KEY=<from keychain>   │
    │   }) ──────────────────────────────────►│
    │                                         │── bind to 0.0.0.0:18432
    │                                         │── run Alembic migrations
    │                                         │── warm up model gateway
    │◄── stdout: SIDECAR_READY:{port} ────────│
    │                                         │
    │── emit('SIDECAR_READY', { port, pid })  │
    │   (to UI layer)                         │
    │                                         │
    │── begin health check loop (30s) ───────►│ GET /health
```

**Ready signal format:** A single line written to stdout, then flushed:

```
SIDECAR_READY:18432
```

Tauri parses this line in `sidecar_state.rs`, stores the port, and emits `SIDECAR_READY` to the UI. If the line is not received within 10 seconds, Tauri emits `SIDECAR_CRASHED` with exit code `null`.

**Secret handshake:** All subsequent HTTP calls from the UI include `X-Sidecar-Secret: {SIDECAR_SECRET}`. The FastAPI middleware validates this header on every request. This prevents other processes on the machine from calling the sidecar without authorization.

---

## 6. FastAPI → Rust Reverse Calls (Privileged Operations)

FastAPI cannot write to the OS keychain, spawn processes, or access the filesystem outside its temp directory. When the orchestrator needs a privileged operation, it calls back to Tauri via the `tauri-plugin-http` internal loop.

**Base URL from FastAPI perspective:** `http://127.0.0.1:{TAURI_IPC_PORT}/` — Tauri exposes a minimal HTTP server for this purpose on a separate port passed as `TAURI_IPC_PORT` in the sidecar env.

```
POST http://127.0.0.1:{TAURI_IPC_PORT}/invoke
Headers: X-Sidecar-Secret: {SIDECAR_SECRET}
Body: {
  "command": "keychain_get",
  "args": { "service": "anthropic", "key": "api_key" }
}
→ 200 { "result": "sk-ant-..." }
   or
→ 403 { "error": "UNAUTHORIZED" }
   or
→ 422 { "error": "COMMAND_NOT_ALLOWED", "allowed": ["keychain_get", "keychain_exists"] }
```

**Allowed reverse commands (allowlist — not configurable at runtime):**
- `keychain_get`
- `keychain_exists`
- `permission_check`

**Explicitly forbidden reverse commands:** Everything else, including `keychain_set`, `keychain_delete`, `workspace_select_root`, `extension_install_from_file`. The FastAPI sidecar must never be able to modify system state — it can only read privileged values.

---

## 7. Trust Tier Reference

Used in `permission.ts`, `extensions.ts`, and `config.ts` across all contracts.

```typescript
export type TrustTier =
  | 'untrusted'         // Prompts, pasted content, remote pages, public connectors
  | 'model_planning'    // Orchestrator reasoning — can propose, not execute high-risk
  | 'controlled_tool'   // Approved MCP servers with scoped permissions
  | 'sensitive_local'   // Filesystem write, credentials, browser sessions, screen
  | 'enterprise_policy' // Org policy overrides — admin-controlled

// Trust tier → allowed permission classes
export const TRUST_TIER_PERMISSIONS: Record<TrustTier, PermissionClass[]> = {
  untrusted: [],
  model_planning: [],
  controlled_tool: ['read_local_files', 'reach_external_networks'],
  sensitive_local: [
    'read_local_files',
    'write_local_files',
    'execute_local_commands',
    'reach_external_networks',
    'use_stored_credentials',
    'open_browser_sessions',
  ],
  enterprise_policy: [
    'read_local_files',
    'write_local_files',
    'execute_local_commands',
    'reach_external_networks',
    'use_stored_credentials',
    'open_browser_sessions',
    'control_screen_and_input',
    'install_extensions',
  ],
}
```

---

## 8. Error Code Registry

**File:** `packages/ipc-types/src/errors.ts`

```typescript
export type AppErrorCode =
  // Keychain
  | 'KEYCHAIN_NOT_FOUND'
  | 'KEYCHAIN_ACCESS_DENIED'
  | 'KEYCHAIN_WRITE_FAILED'
  // Workspace
  | 'WORKSPACE_NOT_REGISTERED'
  | 'WORKSPACE_PATH_OUTSIDE_ROOT'
  | 'WORKSPACE_PICKER_CANCELLED'
  // Permissions
  | 'PERMISSION_DENIED'
  | 'PERMISSION_PROMPT_DISMISSED'
  | 'PERMISSION_EXPIRED'
  // Sidecar
  | 'SIDECAR_NOT_READY'
  | 'SIDECAR_TIMEOUT'
  | 'SIDECAR_CRASHED'
  | 'SIDECAR_AUTH_FAILED'
  // Tasks
  | 'TASK_NOT_FOUND'
  | 'TASK_ALREADY_COMPLETED'
  | 'TASK_APPROVAL_REQUIRED'
  // Extensions
  | 'EXTENSION_MANIFEST_INVALID'
  | 'EXTENSION_HASH_MISMATCH'
  | 'EXTENSION_INSTALL_FAILED'
  | 'EXTENSION_NOT_FOUND'
  | 'EXTENSION_RUNTIME_UNAVAILABLE'
  // MCP
  | 'MCP_SERVER_NOT_READY'
  | 'MCP_TOOL_NOT_FOUND'
  | 'MCP_INVOCATION_FAILED'
  | 'MCP_TIMEOUT'
  // General
  | 'UNAUTHORIZED'
  | 'INTERNAL_ERROR'
  | 'NOT_IMPLEMENTED'

export interface AppError {
  code: AppErrorCode
  message: string
  context?: Record<string, unknown>
}
```

---

## 9. Contract Stability Rules

1. **Additive changes only** — Adding a new optional field to a command or event payload is non-breaking. Removing a field or changing its type is a breaking change requiring a version bump.
2. **Version prefix for breaking changes** — If a command must break backward compatibility, the new version is named `command_name_v2`. The old version is deprecated for one phase before removal.
3. **No undocumented channels** — Any process boundary communication not defined in this document is a protocol violation. If a new boundary is needed, update this document first.
4. **Preview window isolation** — The `preview-window` capability must not gain access to any command in §2.1 (keychain) or §2.3 (permissions). This is enforced in `capabilities/preview-window.json` and reviewed in CODEOWNERS.
5. **SSE stream ordering** — The server guarantees ordering within a single task stream. Events across different task streams make no ordering guarantee.

---

## 10. Implementation Checklist (Phase 0)

- [ ] `packages/ipc-types/` scaffolded with all type files from §2 and §3
- [ ] `keychain_set` / `keychain_get` / `keychain_delete` / `keychain_exists` implemented and tested (§2.1)
- [ ] `sidecar_status` command implemented — returns `starting` before ready (§2.4)
- [ ] `SIDECAR_READY` event emitted from Rust on stdout parse (§5)
- [ ] `SIDECAR_CRASHED` event emitted on 10-second timeout (§5)
- [ ] `X-Sidecar-Secret` middleware active in FastAPI (§5)
- [ ] `GET /health` endpoint returns `{ status, version, db }` (§4.1)
- [ ] `GET /tasks/{task_id}/stream` streams at minimum `token` and `completed` events (§4.6)
- [ ] SSE stream survives 30-second idle without disconnect (keep-alive ping)
- [ ] Reverse call allowlist enforced — `keychain_set` returns `422 COMMAND_NOT_ALLOWED` from FastAPI context (§6)
- [ ] `preview-window.json` capability excludes all keychain commands (§9, Rule 4)
- [ ] All error codes in `AppErrorCode` covered by at least one test case (§8)
