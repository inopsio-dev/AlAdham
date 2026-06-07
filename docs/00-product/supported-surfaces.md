# Supported Surfaces

> Where Al Adham runs, what the user sees, and what is exposed as a "surface" (a user-facing workspace) inside the app. Legacy framing: `supported-surfaces-legacy.md`.

> Al Adham is a unifying shell: the in-app surfaces below are designed so the user can move between them without leaving the product, and so the user can swap **models**, **coding agents**, **skills**, and **MCPs** from any of them.

## Distribution surfaces (where the app ships)

| Surface | Status | Notes |
|---|---|---|
| macOS (Apple Silicon, Intel) | **v1 target — only** | First-class. Signed installer (TBD: signing mechanism). |
| Windows | **Not in v1** | Deferred. No commitment. |
| Linux | **Not in v1** | Deferred. No commitment. |
| Web companion | Not planned | The product is desktop-first. A read-only / control web view may be considered later for remote sessions, but it is not a primary surface. |
| Mobile | Not planned | Out of scope for the foreseeable future. |

The v1 distribution decision (macOS only) is captured in `docs/07-decisions/0002-v1-scope-and-identity.md`. Windows and Linux may be revisited after v1 is stable.

## In-app surfaces (what the user sees inside the app)

These are the workspaces the user can switch between inside the same shell. They share identity, context, memory, and the underlying agent runtime.

### 1. AI IDE — first design

The first surface the user sees and the one with the most product weight in v1.

**Primary job.** Let the user follow code and changes — see what changed, why, and decide what to do.

**Initial shape (v1).** Inspired by VS Code and Cursor, AI-native from the start.

| Region | Role |
|---|---|
| Project / file tree | The workspace the user is currently in. |
| Editor | File viewing and editing. Multi-tab, multi-pane. |
| Diff / change view | The single most important view in v1. Shows pending agent changes, accepted changes, and history. |
| Agent panel | Side panel for chatting with the agent about the current code, requesting changes, and reviewing suggestions. |
| Status / approvals | Notifications, pending approvals, and quick access to "what is the agent doing right now." |
| Terminal (planned) | For tasks that need shell execution. Sandboxed by default. |

**Non-goals for v1.** Full debugger, profiler, language-server completeness — these are v2+ unless they block the core "follow the changes" promise.

### 2. Desktop assistant (chat + cowork) — v1

The same app, same shell, same context — a different surface the user can switch to.

**Primary job.** Low-friction conversation and escalation point for tasks the user does not want to do in the IDE.

**Initial shape (v1).**

| Region | Role |
|---|---|
| Conversation | Threaded chat with attachment, history, and the same context as the IDE. |
| Task runner | Multi-step task view for cowork-style work: goal, plan, status, deliverables, approvals. |
| Skills / plugins | The user can see what the assistant has access to and toggle capabilities. |
| Handoff | "Send to IDE", "Open in project", "Run in workspace" — explicit handoffs to the IDE surface. |

### 3. Extensions / skills / connectors — v1

A first-class settings surface in v1 — not a secondary "manage plugins" page. The user installs, configures, and removes **skills**, **plugins**, and **MCPs** here, with one click where possible. See the groups below.

- An **extensions manager** (see `docs/04-features/settings/extensions-manager.md`) for installing, configuring, and revoking plugins and MCP servers.
- A **skills library** for reusable procedures the user can attach to a workspace or a task.
- A **connectors** view for external services (calendar, email, repo providers, etc.).
- A **coding agent switcher** for choosing which backend (Claude Code, OpenCode, Codex, …) drives the "hands" of the agent. See `0005-switchable-coding-agents.md`.

### 4. Settings — v1 (first-class)

The settings surface is where the unification becomes usable. Every provider- and agent-level choice happens here.

- Account & identity (see `docs/04-features/settings/account.md`).
- Workspace (see `docs/04-features/settings/workspace.md`).
- **Models / providers** (see `docs/04-features/settings/models.md`) — multi-provider, with first-class support for Anthropic, OpenAI, Kimi, DeepSeek, MiniMax, and Ollama cloud. See `0004-multi-provider-model-gateway.md`.
- **Coding agent** (see `0005-switchable-coding-agents.md`) — switchable backend.
- API key manager (see `docs/04-features/settings/api-key-manager.md`).
- Connectors (see `docs/04-features/settings/connectors.md`).
- **Extensions manager** (see `docs/04-features/settings/extensions-manager.md`) — click-to-install skills, plugins, MCPs.
- **GitHub integration** — sign in with GitHub, use GitHub as a model source, manage branches and PRs. (Specifics TBD; see open-questions.)

### 5. Visual / design surface — later (v2+)

Carried over from the legacy framing as a **later** candidate, not a v1 commitment. The platform architecture must not block adding it, but it is not in the v1 surface list.

## Cross-surface guarantees

These are promises every surface must hold, regardless of when it ships.

- **Shared identity.** Sign in once, available everywhere.
- **Shared context.** The `AGENTS.md` and `docs/` of the current workspace are visible to every surface, not just the IDE.
- **Shared memory.** Workspace memory is portable across surfaces, models, and sessions.
- **Shared agent runtime.** The same agent that helps in chat drives edits in the IDE.
- **Explicit handoffs.** Moving work between surfaces is a deliberate user action with a visible handoff bundle (selected files, current task, recent context).
- **Plan-aware feature gating.** A given plan unlocks the surfaces and capabilities that plan covers.
- **Provider-agnostic.** No surface assumes a single model, a single provider, or a single coding agent backend.

## Minimum v1 implementation map

For v1 implementation, the in-app surfaces to actually build are:

1. AI IDE (shell, file tree, editor, diff, agent panel, status).
2. Desktop assistant (chat, task runner, skills/plugins visibility, handoff to IDE).
3. **Settings cluster as a first-class install surface** (account, workspace, **models/providers**, **coding agent switcher**, API keys, connectors, **extensions / skills / MCPs**, GitHub).
4. **Multi-provider model gateway** (Anthropic, OpenAI, Kimi, DeepSeek, MiniMax, Ollama cloud).
5. **Switchable coding agent backend** (Claude Code, OpenCode, Codex, …).
6. **Unified workspace convention** (`AGENTS.md` + `.aladham/` at the project root; see `0003` and `0007`).
7. Shared cross-cutting layer: identity, context, memory, agent runtime, MCP integration, IPC, GitHub.
8. **Unified workspace convention** — `.aladham/` at the project root (project scope) and `~/Library/Application Support/aladham/` (user scope), with the precedence rule from `0008-project-vs-user-scope.md`.

Everything else is "do not block it, do not build it in v1."
