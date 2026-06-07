# IPC Contract Definitions

**Document type:** API Contract Reference  
**Status:** Authoritative — Phase 0 Foundation  
**Required by:** `17-adham-desktop-tech-spec.md` — *"IPC contract definitions between UI, host, and worker services"*  
**Implements:** `packages/ipc-types/` stubs defined in `monorepo-structure.md §7`

All Tauri commands, Tauri events, and FastAPI SSE event types are defined here. No command or event may be implemented without a contract entry in this document.

---

## 1. Contract Governance Rules

1. **UI code calls Tauri commands** via `invoke<ReturnType>(commandName, args)`. Return types are typed at both ends — TypeScript in `packages/ipc-types/` and Rust in `src-tauri/src/commands/`.
2. **Rust emits Tauri events** via `app.emit(event_name, payload)`. The UI subscribes via `listen<PayloadType>(event_name, handler)`.
3. **FastAPI SSE streams** are consumed by the UI via `EventSource` + `eventsource-parser`. Every SSE stream has a typed event envelope.
4. **Error envelope** is standardized. All Tauri command errors return `AppError`. All FastAPI errors return `ApiError`. No raw strings.
5. **No secrets in IPC.** Commands that need secrets fetch them from the keychain in Rust and never pass them through IPC to the UI layer.
6. **Capability-gated.** Each command is only callable from windows listed in the relevant `capabilities/*.json` file. Commands not listed in a window's capability file will fail silently at the Tauri level.

---

## 2. Standard Error Types

### 2.1 `AppError` — Tauri Command Errors (Rust → TypeScript)

All Tauri commands return `Result<T, AppError>`. The TypeScript `invoke()` call throws a serialized `AppError` on failure.

```typescript
// packages/ipc-types/src/errors.ts
export interface AppError {
  code: AppErrorCode;
  message: string;           // Human-readable, safe to display
  field?: string;            // For validation errors: which field failed
  path?: string;             // For filesystem errors: which path
  details?: Record<string, unknown>;
}

export type AppErrorCode =
  // Config
  | "CONFIG_INVALID"
  | "CONFIG_VERSION_UNSUPPORTED"
  | "CONFIG_WRITE_FAILED"
  // Workspace
  | "WORKSPACE_PATH_NOT_FOUND"
  | "WORKSPACE_PATH_NOT_DIRECTORY"
  | "WORKSPACE_ROOT_ALREADY_EXISTS"
  | "WORKSPACE_ROOT_NOT_FOUND"
  | "WORKSPACE_PERMISSION_DENIED"
  | "WORKSPACE_OUTSIDE_ALLOWED_ROOT"
  // Extension
  | "EXTENSION_MANIFEST_INVALID"
  | "EXTENSION_HASH_MISMATCH"
  | "EXTENSION_INSTALL_FAILED"
  | "EXTENSION_RUNTIME_UNAVAILABLE"
  | "EXTENSION_NOT_FOUND"
  // MCP
  | "MCP_SERVER_NOT_READY"
  | "MCP_TIMEOUT"
  | "MCP_PROTOCOL_ERROR"
  // Keychain
  | "KEYCHAIN_ACCESS_DENIED"
  | "KEYCHAIN_KEY_NOT_FOUND"
  | "KEYCHAIN_WRITE_FAILED"
  // Sidecar
  | "SIDECAR_NOT_READY"
  | "SIDECAR_STARTUP_FAILED"
  | "SIDECAR_CRASHED"
  // OAuth / Connector
  | "OAUTH_CANCELLED"
  | "OAUTH_STATE_MISMATCH"
  | "OAUTH_CODE_EXCHANGE_FAILED"
  | "TOKEN_REFRESH_FAILED"
  | "CONNECTOR_NOT_FOUND"
  // Permissions
  | "PERMISSION_DENIED"
  | "PERMISSION_GRANT_NOT_FOUND"
  // File
  | "FILE_NOT_FOUND"
  | "FILE_WRITE_FAILED"
  | "FILE_READ_FAILED"
  // Generic
  | "UNEXPECTED_ERROR"
```

### 2.2 `ApiError` — FastAPI HTTP Errors (Python → TypeScript)

```typescript
// packages/ipc-types/src/errors.ts
export interface ApiError {
  code: string;
  message: string;
  field?: string;
  taskRunId?: string;
  requestId?: string;
}
```

---

## 3. Tauri Command Contracts

### 3.1 Config Commands

**Capability:** `main-window.json`

```typescript
// packages/ipc-types/src/commands/config.ts

// Read user preferences
invoke<UserConfig>("config:read-user"): Promise<UserConfig>

// Write user preferences (partial update — only provided fields are changed)
invoke<void>("config:write-user", { patch: Partial<UserConfig> }): Promise<void>

// Read MCP server definitions
invoke<McpServersConfig>("config:read-mcp-servers"): Promise<McpServersConfig>

// Write MCP server definitions (full replace — atomic write)
invoke<void>("config:write-mcp-servers", { config: McpServersConfig }): Promise<void>

// Validate MCP config JSON without writing
invoke<McpConfigValidationResult>("config:validate-mcp-servers", { json: string }): Promise<McpConfigValidationResult>

interface McpConfigValidationResult {
  valid: boolean;
  errors: Array<{ line: number; col: number; message: string }>;
  serverCount: number;
  enabledCount: number;
}
```

### 3.2 Workspace Commands

**Capability:** `main-window.json`  
**Implemented in:** `apps/desktop/src-tauri/src/commands/workspace.rs`

```typescript
// packages/ipc-types/src/commands/workspace.ts

// Open native OS folder picker. Returns null if user cancels.
invoke<SelectRootResult | null>("workspace:select-root", {
  initialPath?: string
}): Promise<SelectRootResult | null>

interface SelectRootResult {
  path: string;
  suggestedAlias: string;         // Folder basename
  projectConfigExists: boolean;
  tierSuggestion: PermissionTier; // "write" default, "read" if path looks sensitive
}

// Add a workspace root. Updates tauri-plugin-fs allowlist immediately.
invoke<WorkspaceRoot>("workspace:add-root", {
  args: AddRootArgs
}): Promise<WorkspaceRoot>

interface AddRootArgs {
  path: string;
  alias?: string;                 // null = use folder basename
  tier: PermissionTier;
}

// Remove a workspace root. Revokes fs scope immediately.
invoke<void>("workspace:remove-root", { id: string }): Promise<void>

// List all active workspace roots
invoke<WorkspaceRoot[]>("workspace:list-roots"): Promise<WorkspaceRoot[]>

// Update alias or tier on an existing root
invoke<WorkspaceRoot>("workspace:update-root", {
  args: UpdateRootArgs
}): Promise<WorkspaceRoot>

interface UpdateRootArgs {
  id: string;
  alias?: string;
  tier?: PermissionTier;
}

// List recently removed roots (for history / re-add)
invoke<WorkspaceRoot[]>("workspace:list-history", {
  limit?: number                  // default 10
}): Promise<WorkspaceRoot[]>

// Re-add a root from history
invoke<WorkspaceRoot>("workspace:restore-root", {
  id: string;
  tier?: PermissionTier;
}): Promise<WorkspaceRoot>

// Open workspace.adhamdesktop.project.json in system default editor
invoke<void>("workspace:open-project-config", { rootId: string }): Promise<void>
```

### 3.3 Permission Commands

**Capability:** `main-window.json`  
**Implemented in:** `apps/desktop/src-tauri/src/commands/permissions.rs`

```typescript
// packages/ipc-types/src/commands/permissions.ts

// Request a permission grant (shows approval dialog if not already granted)
invoke<PermissionGrant>("permission:request", {
  permissionClass: PermissionClass;
  grantedToType: "extension" | "connector" | "task_run" | "user";
  grantedToId: string;
  workspaceId?: string;
  scopePath?: string;             // For file grants: which path
}): Promise<PermissionGrant>

interface PermissionGrant {
  id: string;
  permissionClass: PermissionClass;
  grantedToType: string;
  grantedToId: string;
  workspaceId: string | null;
  grantedAt: string;
  revoked: boolean;
  revokedAt: string | null;
  scopePath: string | null;
}

// Revoke a specific grant
invoke<void>("permission:revoke", { grantId: string }): Promise<void>

// List all grants (optionally filtered)
invoke<PermissionGrant[]>("permission:list", {
  grantedToId?: string;
  permissionClass?: PermissionClass;
  includeRevoked?: boolean;
}): Promise<PermissionGrant[]>

// Check if a specific grant exists (no dialog — query only)
invoke<boolean>("permission:check", {
  permissionClass: PermissionClass;
  grantedToId: string;
  workspaceId?: string;
}): Promise<boolean>
```

### 3.4 Keychain Commands

**Capability:** `main-window.json` — restricted subset only.  
**Implemented in:** `apps/desktop/src-tauri/src/commands/keychain.rs`

> **Security rule:** The UI never receives secret values. All keychain commands that read secrets do so in Rust only. The UI only stores or deletes — it never retrieves raw values.

```typescript
// packages/ipc-types/src/commands/keychain.ts

// Store an API key or secret. Value is written to OS keychain directly.
invoke<void>("keychain:set", {
  service: string;
  key: string;
  value: string;
}): Promise<void>

// Check if a key exists in the keychain (does NOT return the value)
invoke<boolean>("keychain:exists", {
  service: string;
  key: string;
}): Promise<boolean>

// Delete a key from the keychain
invoke<void>("keychain:delete", {
  service: string;
  key: string;
}): Promise<void>

// Delete all keys under a service namespace (used on extension uninstall)
invoke<number>("keychain:delete-namespace", {
  service: string;   // e.g. "adham.ext.com.anthropic.filesystem"
}): Promise<number>  // Returns count of deleted keys
```

### 3.5 Extension Commands

**Capability:** `main-window.json`  
**Implemented in:** `apps/desktop/src-tauri/src/commands/extensions.rs`

```typescript
// packages/ipc-types/src/commands/extensions.ts

// Validate a .mcpb bundle without installing (dry-run)
invoke<ExtensionManifest>("extension:install-from-file", {
  path: string;
  dryRun: true;
}): Promise<ExtensionManifest>

// Install a .mcpb bundle (dry-run: false)
invoke<ExtensionManifest>("extension:install-from-file", {
  path: string;
  dryRun: false;
  config: Record<string, unknown>;
}): Promise<ExtensionManifest>

// Enable an installed extension (spawns MCP server process)
invoke<void>("extension:enable", { extensionId: string }): Promise<void>

// Disable an extension (stops MCP server process)
invoke<void>("extension:disable", { extensionId: string }): Promise<void>

// Uninstall an extension
invoke<void>("extension:uninstall", {
  extensionId: string;
  removeSecrets: boolean;   // If true, deletes all keychain entries for this extension
}): Promise<void>

// List all installed extensions
invoke<ExtensionRegistryEntry[]>("extension:list"): Promise<ExtensionRegistryEntry[]>

// Get health state for a specific extension
invoke<ExtensionHealth>("extension:health", {
  extensionId: string
}): Promise<ExtensionHealth>

interface ExtensionHealth {
  extensionId: string;
  lifecycleState: ExtensionLifecycleState;
  pid: number | null;
  uptime: number | null;            // seconds
  lastToolCallAt: string | null;
  crashCount24h: number;
  lastHealthCheck: string | null;
  recentLogs: string[];             // Last 20 log lines, filtered for secrets
}
```

### 3.6 Sidecar Commands

**Capability:** `main-window.json`  
**Implemented in:** `apps/desktop/src-tauri/src/commands/sidecar.rs`

```typescript
// packages/ipc-types/src/commands/sidecar.ts

// Get current sidecar status and port
invoke<SidecarStatus>("sidecar:status"): Promise<SidecarStatus>

interface SidecarStatus {
  ready: boolean;
  port: number | null;
  pid: number | null;
  uptime: number | null;    // seconds
  version: string | null;
}

// Force-restart the sidecar (dev / recovery)
invoke<void>("sidecar:restart"): Promise<void>
```

### 3.7 Connector Commands

**Capability:** `main-window.json`  
**Implemented in:** `apps/desktop/src-tauri/src/commands/connectors.rs`  
**Note:** Implemented in Phase 3.

```typescript
// packages/ipc-types/src/commands/connectors.ts

// Initiate OAuth connect flow (opens system browser, blocks until complete or cancelled)
invoke<ConnectorConnectResult>("connector:connect", {
  connectorId: string;
  requestedScopes: string;       // Space-separated
  requestedServices?: string;    // JSON array of service IDs for multi-service connectors
}): Promise<ConnectorConnectResult>

interface ConnectorConnectResult {
  success: boolean;
  connectorId: string;
  accountEmail?: string;
  accountName?: string;
  grantedScopes?: string;
  error?: AppError;
}

// Disconnect a connector and revoke token at provider
invoke<void>("connector:disconnect", { connectorId: string }): Promise<void>

// Force immediate token refresh
invoke<void>("connector:refresh-token", { connectorId: string }): Promise<void>

// Check if connector has a valid token (no value returned)
invoke<boolean>("connector:is-connected", { connectorId: string }): Promise<boolean>

// List all connector state snapshots (no token values)
invoke<ConnectorStateSnapshot[]>("connector:list"): Promise<ConnectorStateSnapshot[]>

interface ConnectorStateSnapshot {
  connectorId: string;
  displayName: string;
  iconSlug: string;
  state: ConnectorState;
  accountEmail: string | null;
  accountName: string | null;
  grantedScopes: string;
  toolCount: number;
  tokenExpiryAt: string | null;
  callCount7d: number;
}
```

---

## 4. Tauri Events

Events are emitted by the Rust host and consumed by the UI via `listen()`.

### 4.1 Workspace Events

```typescript
// packages/ipc-types/src/events/workspace.ts

// Emitted when a root is added (including after restore)
listen<WorkspaceRoot>("workspace:root-added", handler)

// Emitted when a root is removed
listen<{ id: string; path: string }>("workspace:root-removed", handler)

// Emitted when root metadata changes (alias, tier, lastUsedAt, status)
listen<WorkspaceRoot>("workspace:root-updated", handler)
```

### 4.2 MCP / Extension Events

```typescript
// packages/ipc-types/src/events/mcp.ts

interface McpServerStateChangedPayload {
  extensionId: string;
  serverId: string;              // mcp-servers.json key name
  state: McpServerLifecycleState;
  pid: number | null;
  errorMessage: string | null;
}

// Emitted on every MCP server lifecycle transition
listen<McpServerStateChangedPayload>("mcp:server-state-changed", handler)

type McpServerLifecycleState =
  | "discovered" | "configured" | "launching" | "ready"
  | "active" | "suspended" | "stopping" | "stopped" | "error"
```

### 4.3 Sidecar Events

```typescript
// packages/ipc-types/src/events/sidecar.ts

// Emitted when sidecar is ready (after startup handshake completes)
listen<{ port: number; version: string }>("sidecar:ready", handler)

// Emitted if sidecar crashes unexpectedly
listen<{ exitCode: number | null; stderr: string }>("sidecar:crashed", handler)

// Emitted during restart cycle
listen<{ phase: "stopping" | "starting" | "ready" }>("sidecar:restarting", handler)
```

### 4.4 Connector Events

```typescript
// packages/ipc-types/src/events/connectors.ts

// Emitted on every connector state change
listen<{
  connectorId: string;
  state: ConnectorState;
  accountEmail?: string;
}>("connector:state-changed", handler)

// Emitted after silent token refresh
listen<{
  connectorId: string;
  newExpiry: string;              // ISO 8601
}>("connector:token-refreshed", handler)
```

### 4.5 Update Events

```typescript
// packages/ipc-types/src/events/update.ts

listen<{
  version: string;
  releaseNotes: string;
  mandatory: boolean;
}>("update:available", handler)

listen<{ bytesDownloaded: number; totalBytes: number }>("update:download-progress", handler)

listen<void>("update:ready-to-install", handler)
```

---

## 5. FastAPI SSE Event Stream

The UI subscribes to task event streams at: `GET http://127.0.0.1:{sidecarPort}/tasks/{taskId}/stream`

All events are delivered as Server-Sent Events. Each event has a `data` field containing a JSON-encoded `TaskEvent` envelope.

### 5.1 `TaskEvent` Envelope

```typescript
// packages/ipc-types/src/events/task-events.ts

export type TaskEvent =
  | TaskPlanningEvent
  | TaskStepEvent
  | TaskToolCallEvent
  | TaskTokenEvent
  | TaskArtifactEvent
  | TaskApprovalRequiredEvent
  | TaskCompletedEvent
  | TaskFailedEvent
  | TaskCancelledEvent
  | TaskHeartbeatEvent

interface TaskEventBase {
  taskRunId: string;
  sequenceNumber: number;         // Monotonically increasing per task stream
  timestamp: string;              // ISO 8601
}
```

### 5.2 Individual Event Types

```typescript
interface TaskPlanningEvent extends TaskEventBase {
  type: "planning";
  stepCount: number;
  steps: PlanStep[];
}

interface TaskStepEvent extends TaskEventBase {
  type: "step_started" | "step_completed" | "step_failed";
  stepIndex: number;
  stepDescription: string;
  toolName: string | null;
}

interface TaskToolCallEvent extends TaskEventBase {
  type: "tool_call";
  toolName: string;               // e.g. "read_file"
  serverId: string;               // Which MCP server
  args: Record<string, unknown>;  // Tool arguments — no secrets
  permissionClass: PermissionClass;
}

interface TaskToolResultEvent extends TaskEventBase {
  type: "tool_result";
  toolName: string;
  serverId: string;
  success: boolean;
  durationMs: number;
  errorMessage: string | null;
}

interface TaskTokenEvent extends TaskEventBase {
  type: "token";
  content: string;                // One or more tokens from model stream
  tokenDelta: number;             // Token count for this chunk
}

interface TaskArtifactEvent extends TaskEventBase {
  type: "artifact";
  artifactId: string;
  artifactType: ArtifactType;
  revisionNumber: number;
  previewStatus: "provisional" | "approved" | "exported";
}

interface TaskGeneratedFileEvent extends TaskEventBase {
  type: "generated_file";
  fileId: string;
  fileName: string;
  format: string;
  filePath: string;
  writeStatus: WriteStatus;
}

interface TaskApprovalRequiredEvent extends TaskEventBase {
  type: "approval_required";
  reason: string;
  proposedActions: ProposedAction[];
  timeoutMs: number;              // How long until auto-cancel if no response
}

interface ProposedAction {
  actionType: string;             // "file_write" | "file_delete" | "tool_call" | "execute_command"
  description: string;
  permissionClass: PermissionClass;
  riskLevel: "low" | "medium" | "high" | "critical";
  targetPath?: string;
}

interface TaskCompletedEvent extends TaskEventBase {
  type: "completed";
  summary: string;
  artifactIds: string[];
  generatedFileIds: string[];
  totalTokens: number;
  durationMs: number;
}

interface TaskFailedEvent extends TaskEventBase {
  type: "failed";
  errorCode: string;
  errorMessage: string;
  stepIndex: number | null;
}

interface TaskCancelledEvent extends TaskEventBase {
  type: "cancelled";
  reason: "user_request" | "approval_timeout" | "permission_denied" | "resource_limit";
}

interface TaskHeartbeatEvent extends TaskEventBase {
  type: "heartbeat";              // Emitted every 15s to keep SSE connection alive
}
```

---

## 6. FastAPI HTTP Endpoints

These are the REST endpoints consumed by the UI via the sidecar HTTP client (`apps/desktop/src/lib/sidecar.ts`).

> **Note:** All requests must include `X-Sidecar-Secret: {sidecarSecret}` header. The secret is assigned by Rust at startup and passed to the UI via the `sidecar:ready` event. This prevents other processes from calling the local HTTP API.

### 6.1 Health

```
GET  /health
→ 200 { status: "ok", version: string, dbStatus: "ok" | "error", uptime: number }
```

### 6.2 Conversations

```
GET  /conversations
     ?surface=chat|cowork|code|design  (optional filter)
     ?limit=50&offset=0
→ 200 { items: ConversationSummary[], total: number }

GET  /conversations/{id}
→ 200 ConversationDetail

POST /conversations
     body: { surface: string; workspaceId?: string; modelId?: string }
→ 201 ConversationDetail

DELETE /conversations/{id}
→ 204

GET  /conversations/{id}/messages?limit=50&before={messageId}
→ 200 { items: Message[], hasMore: boolean }
```

### 6.3 Tasks

```
POST /tasks
     body: {
       conversationId?: string;
       workspaceId: string;
       objective: string;
       modelId?: string;
       contextFiles?: string[];
     }
→ 201 { taskRunId: string, status: "created" }

GET  /tasks/{taskRunId}
→ 200 TaskRun

GET  /tasks/{taskRunId}/stream        ← SSE stream (see §5)
→ 200 text/event-stream

POST /tasks/{taskRunId}/approve
     body: { approved: boolean; note?: string }
→ 200 { taskRunId: string, status: TaskStatus }

POST /tasks/{taskRunId}/cancel
→ 200 { taskRunId: string, status: "cancelled" }

GET  /tasks?workspaceId={id}&status={status}&limit=20&offset=0
→ 200 { items: TaskRunSummary[], total: number }
```

### 6.4 Artifacts

```
GET  /artifacts/{artifactId}
→ 200 Artifact

GET  /artifacts/{artifactId}/revisions
→ 200 { items: Artifact[], current: string }

POST /artifacts/{artifactId}/export
     body: { destinationPath: string; format?: string }
→ 200 { fileId: string, filePath: string, writeStatus: WriteStatus }

GET  /tasks/{taskRunId}/artifacts
→ 200 { items: Artifact[] }
```

### 6.5 Extensions (FastAPI side)

```
GET  /extensions
→ 200 { items: ExtensionRecord[], total: number }

GET  /extensions/{extensionId}
→ 200 ExtensionRecord

GET  /extensions/{extensionId}/tools
→ 200 { tools: ToolCatalogEntry[] }

POST /extensions/{extensionId}/events
     body: { event: "enabled"|"disabled"|"crashed"|"removed"; metadata?: object }
→ 200 { logged: true }

GET  /extensions/{extensionId}/audit?limit=20&offset=0
→ 200 { items: AuditEvent[], total: number }
```

### 6.6 Connectors (FastAPI side — Phase 3)

```
GET  /connectors
→ 200 { items: ConnectorRecord[], connectedCount: number, total: number }

GET  /connectors/{connectorId}
→ 200 ConnectorRecord

GET  /connectors/{connectorId}/tools
→ 200 { tools: ConnectorToolEntry[] }

POST /connectors/{connectorId}/activate
     body: { grantedScopes?: string; grantedServices?: string }
→ 200 { connectorId: string, toolCount: number, tools: ConnectorToolEntry[] }

POST /connectors/{connectorId}/deactivate
→ 200 { connectorId: string, toolsRemoved: number }

POST /connectors/{connectorId}/token-updated
     body: { newExpiry: string }
→ 200 { connectorId: string, newExpiry: string }

POST /connectors/{connectorId}/test
→ 200 { success: boolean, error?: string, latencyMs: number }

GET  /connectors/{connectorId}/audit?limit=20&offset=0
→ 200 { items: ConnectorAuditEvent[], total: number }

GET  /connectors/tools/catalog
→ 200 { tools: ConnectorToolEntry[] }    ← All tools from all connected connectors
```

### 6.7 Models

```
GET  /models/available
→ 200 { models: ModelEntry[] }

GET  /models/{modelId}/capabilities
→ 200 ModelCapabilities
```

---

## 7. UI Hook Contracts

These are the primary React hooks that wrap the IPC layer. They are documented here as contracts so the hook API is agreed before implementation.

### 7.1 `useTauriCommand`

```typescript
// apps/desktop/src/hooks/useTauriCommand.ts

function useTauriCommand<TArgs, TResult>(
  command: string,
  options?: {
    onSuccess?: (data: TResult) => void;
    onError?: (error: AppError) => void;
  }
): {
  execute: (args: TArgs) => Promise<TResult>;
  loading: boolean;
  error: AppError | null;
  reset: () => void;
}
```

### 7.2 `useTaskStream`

```typescript
// apps/desktop/src/hooks/useTaskStream.ts

function useTaskStream(taskRunId: string | null): {
  events: TaskEvent[];
  status: TaskStatus;
  isStreaming: boolean;
  latestToken: string;        // For real-time token render
  artifacts: TaskArtifactEvent[];
  approvalRequired: TaskApprovalRequiredEvent | null;
  approve: (approved: boolean) => Promise<void>;
  cancel: () => Promise<void>;
  error: string | null;
}
```

### 7.3 `useWorkspace`

```typescript
// apps/desktop/src/hooks/useWorkspace.ts

function useWorkspace(): {
  roots: WorkspaceRoot[];
  history: WorkspaceRoot[];
  activeRootId: string | null;
  isLoading: boolean;
  addRoot: (args: AddRootArgs) => Promise<WorkspaceRoot>;
  removeRoot: (id: string) => Promise<void>;
  updateRoot: (args: UpdateRootArgs) => Promise<WorkspaceRoot>;
  restoreRoot: (id: string, tier?: PermissionTier) => Promise<WorkspaceRoot>;
  setActiveRoot: (id: string | null) => void;
  selectFolder: (initialPath?: string) => Promise<SelectRootResult | null>;
}
```

### 7.4 `useExtensions`

```typescript
// apps/desktop/src/hooks/useExtensions.ts

function useExtensions(): {
  extensions: ExtensionRegistryEntry[];
  isLoading: boolean;
  install: (path: string, config: Record<string, unknown>) => Promise<ExtensionManifest>;
  validate: (path: string) => Promise<ExtensionManifest>;    // dry-run
  enable: (extensionId: string) => Promise<void>;
  disable: (extensionId: string) => Promise<void>;
  uninstall: (extensionId: string, removeSecrets: boolean) => Promise<void>;
  getHealth: (extensionId: string) => Promise<ExtensionHealth>;
}
```

### 7.5 `useSidecarHealth`

```typescript
// apps/desktop/src/hooks/useSidecarHealth.ts

function useSidecarHealth(): {
  status: SidecarStatus;
  isReady: boolean;
  port: number | null;
  restart: () => Promise<void>;
}
```

---

## 8. Capability → Command Mapping

Every command and event is gated by a Tauri capability file. This table defines which window can call which command.

| Command / Event | `main-window` | `preview-window` | `dev-tools` |
|---|---|---|---|
| `config:*` | ✅ | ❌ | ✅ |
| `workspace:*` | ✅ | ❌ | ✅ |
| `permission:*` | ✅ | ❌ | ✅ |
| `keychain:set` | ✅ | ❌ | ❌ |
| `keychain:exists` | ✅ | ❌ | ✅ |
| `keychain:delete` | ✅ | ❌ | ❌ |
| `keychain:delete-namespace` | ✅ | ❌ | ❌ |
| `extension:*` | ✅ | ❌ | ✅ |
| `sidecar:status` | ✅ | ❌ | ✅ |
| `sidecar:restart` | ✅ | ❌ | ✅ |
| `connector:*` | ✅ | ❌ | ✅ |
| `fs:*` (tauri-plugin-fs) | ✅ | ✅ (read only) | ✅ |
| `shell:open` | ✅ | ❌ | ❌ |
| `shell:execute` | ✅ (MCP spawn only) | ❌ | ❌ |
| Emit: `workspace:root-*` | ✅ | ❌ | — |
| Emit: `mcp:server-state-changed` | ✅ | ❌ | — |
| Emit: `sidecar:*` | ✅ | ❌ | — |
| Emit: `connector:*` | ✅ | ❌ | — |
| Emit: `update:*` | ✅ | ❌ | — |

---

## 9. Phase Availability

| Section | Phase |
|---|---|
| Config commands `§3.1` | Phase 0 |
| Workspace commands `§3.2` | Phase 1 |
| Permission commands `§3.3` | Phase 1 |
| Keychain commands `§3.4` | Phase 1 |
| Extension commands `§3.5` | Phase 2 |
| Sidecar commands `§3.6` | Phase 0 |
| Connector commands `§3.7` | Phase 3 |
| Workspace events `§4.1` | Phase 1 |
| MCP events `§4.2` | Phase 2 |
| Sidecar events `§4.3` | Phase 0 |
| Connector events `§4.4` | Phase 3 |
| Update events `§4.5` | Phase 4 |
| Task SSE stream `§5` | Phase 1 |
| FastAPI: Health `§6.1` | Phase 0 |
| FastAPI: Conversations `§6.2` | Phase 1 |
| FastAPI: Tasks `§6.3` | Phase 1 |
| FastAPI: Artifacts `§6.4` | Phase 2 |
| FastAPI: Extensions `§6.5` | Phase 2 |
| FastAPI: Connectors `§6.6` | Phase 3 |
| FastAPI: Models `§6.7` | Phase 1 |

---

## 10. Document Authority

This document implements the `packages/ipc-types/` package stubs defined in `monorepo-structure.md §7` and fulfils the *"IPC contract definitions between UI, host, and worker services"* deliverable required by `17-adham-desktop-tech-spec.md`.

Feature specs that reference IPC commands must cite this document and use the exact command names, argument shapes, and return types defined here. Deviations require a PR that updates this document first.
