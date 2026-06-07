# Feature Inventory

> Capability groups and what each contains. Inventory is organized **by capability**, not by surface, so a feature can be implemented once and used from multiple surfaces. Legacy framing: `feature-inventory-legacy.md`.

## How to read this

- **Confirmed** — a feature is explicitly stated in `what-is-al-adham.md` or `overview.md`.
- **Planned for v1** — a feature is implied by the v1 surface list and the principles, and is targeted for v1.
- **Planned for v2+** — same, but explicitly deferred.
- **TBD** — direction is set, specifics are not. See `docs/08-known-unknowns/open-questions.md`.

If a feature is not listed here, that is **not** a verdict that it is out of scope. The product is intentionally open-ended.

## Unifying theme

Al Adham is a **unifying shell** for fragmented AI tooling. Each capability group below is read against this lens: every group that touches models, agents, skills, plugins, MCPs, or workspace files must be **provider-agnostic** and **switchable by the user** at runtime, with no migration cost.

---

## 1. Platform

The shared substrate every surface relies on.

| Feature | Status | Notes |
|---|---|---|
| Installed desktop app (Tauri v2) | Planned v1 | **macOS only.** See `0002-v1-scope-and-identity.md`. |
| Local-first storage of workspace state | Planned v1 | Where memory, settings, and project state live. |
| Auth0-backed identity & sign-in | Planned v1 | All sign-in flows route through Auth0. See `0002-v1-scope-and-identity.md`. |
| Free live account tier | Planned v1 | v1 entry-point account. See `0002-v1-scope-and-identity.md`. |
| Plan-aware feature gating | Planned v1 | Only the free tier is in v1. See `docs/03-platform/auth-subscriptions-and-plans.md` (legacy) — to be rewritten for the new direction. |
| Auto-update channel | TBD | Required before public distribution. |
| Crash reporting / diagnostics opt-in | TBD | Opt-in, not default. |
| IPC contract layer (host ↔ UI ↔ workers) | Planned v1 | See `docs/05-ipc/`. |
| Workspace context loader (`AGENTS.md` + `docs/`) | Planned v1 | Universal context. |
| Portable workspace memory | Planned v1 | See `docs/ai/memory.md`. |

## 2. AI IDE

The first surface. The job is to let the user follow code and changes.

| Feature | Status | Notes |
|---|---|---|
| Project / workspace view (file tree) | Planned v1 | |
| Multi-tab, multi-pane editor | Planned v1 | |
| File open / edit / save | Planned v1 | |
| Diff view (unified or split) | Planned v1 | **Critical**: the "follow the changes" core. |
| Change history (per file, per session, per workspace) | Planned v1 | |
| Agent panel (side chat bound to the current code) | Planned v1 | |
| Pending changes / approval queue | Planned v1 | Tied to autonomy guarantees. |
| Status & notifications (what is the agent doing) | Planned v1 | |
| Integrated terminal | Planned v1 | Sandboxed by default. |
| Git integration (status, diff, commit, push) | Planned v1 | At least: read; full write flow TBD. |
| Search across workspace | Planned v1 | |
| Multi-root / monorepo workspace | TBD | Likely v2. |
| Debugger integration | Not in v1 | v2+ unless blocking. |
| Language-server-agnostic extension model | TBD | Tied to the plugin trust model. |

## 3. Desktop assistant (chat + cowork)

The second surface. Conversation and escalation, sharing the same runtime as the IDE.

| Feature | Status | Notes |
|---|---|---|
| Threaded chat | Planned v1 | |
| Attachments and context import from the workspace | Planned v1 | |
| Session history per workspace | Planned v1 | |
| Multi-step task runner (cowork) | Planned v1 | Goal → plan → status → review. |
| Sub-agent / delegated task decomposition | Planned v1 | Lightweight, reviewable. |
| Skills invocation inside a chat/task | Planned v1 | |
| Handoff to IDE ("open this in the project", "apply this as a change") | Planned v1 | Explicit, visible. |
| Recurring / scheduled tasks | TBD | Likely v2. |
| Voice input / output | Not in v1 | |
| Multimodal inputs (image, file) | TBD | Probably v1 for images, full multimodal v2. |

## 4. Autonomy layer

Cross-cutting. The agent can do work, not just suggest it.

| Feature | Status | Notes |
|---|---|---|
| Plan-then-act loop with review checkpoints | Planned v1 | |
| Approval queue for destructive / sensitive actions | Planned v1 | |
| Audit trail of agent actions per workspace | Planned v1 | |
| Rollback / undo of an agent session | Planned v1 | |
| Bounded autonomy scopes (e.g., "edit only this folder") | Planned v1 | |
| Background / long-running task continuation | TBD | Local for v1; remote TBD. |
| Hosted / remote execution offload | TBD | Not in v1. |
| Multi-agent coordination (cowork across agents) | Planned v1 (light) | Heavy coordination v2. |

## 4b. Model gateway (multi-provider)

Al Adham is **provider-agnostic**. The model the agent uses is a setting, not a commitment. The model gateway is the layer that abstracts provider-specific APIs behind a single interface, so no surface or feature has to know which provider it is talking to.

| Feature | Status | Notes |
|---|---|---|
| Anthropic provider adapter | Planned v1 | First-class in v1. |
| OpenAI provider adapter | Planned v1 | First-class in v1. |
| Kimi provider adapter | Planned v1 | First-class in v1. |
| DeepSeek provider adapter | Planned v1 | First-class in v1. |
| MiniMax provider adapter | Planned v1 | First-class in v1. |
| Ollama cloud provider adapter | Planned v1 | Default starter. See `0006-v1-pricing-and-tiers.md`. |
| GitHub Models provider adapter | TBD | Tied to the GitHub integration decision. |
| Provider routing / fallback | TBD | Tied to reliability story. |
| Per-workspace default model | Planned v1 | |
| Per-task model override | Planned v1 | |
| Streaming response handling (provider-agnostic) | Planned v1 | |
| Token usage tracking per provider | Planned v1 | |
| Provider-specific quirks kept inside adapters | Planned v1 | No provider leaks into product code. |

## 4c. Coding agent backends (switchable)

Like Zed's dev IDE, Al Adham lets the user pick **which coding agent drives the "hands"** of the IDE — Claude Code, OpenCode, Codex, or another. Al Adham owns the shell, the diff view, the approval queue, the workspace context, and the memory; the chosen backend supplies the tool-calling loop and the model connection (or delegates to the model gateway).

| Feature | Status | Notes |
|---|---|---|
| Claude Code backend | Planned v1 | First-class. |
| OpenCode backend | Planned v1 | First-class. |
| Codex backend | Planned v1 | First-class. |
| Switchable at runtime | Planned v1 | The user can change the active backend without losing context. |
| Unified diff/change feed across backends | Planned v1 | Every backend's edits land in the same approval queue. |
| Unified tool-call surface (MCP, file ops, shell) | Planned v1 | Each backend exposes its tools through the same registry. |
| BYO CLI vs. bundled install | TBD | See open-questions. |
| Custom backend registration | Not in v1 | After the trust model stabilizes. |

## 5. Extensions, skills, connectors

How the platform grows without a rewrite. In Al Adham, these are not siloed in a single marketplace — they are **one namespace** under the unified workspace convention, with **click-to-install** from settings.

| Feature | Status | Notes |
|---|---|---|
| **Unified extension namespace** under `.aladham/` | Planned v1 | One folder, one discovery path. See `0003-unified-workspace-convention.md` and `0007-brand-and-namespace.md`. |
| MCP server integration | Planned v1 | Primary extension substrate. |
| **Click-to-install skills, plugins, MCPs** from settings | Planned v1 | No hand-editing of config files. |
| **Curated unified registry** (or aggregated registries) | TBD | Source of click-to-install. See open-questions. |
| Extension configuration UI | Planned v1 | See `docs/04-features/settings/extensions-manager.md`. |
| Secrets handling for extension config | Planned v1 | See `docs/ai/security.md`. |
| Extension permission / capability model | Planned v1 | |
| Skills as first-class reusable procedures | Planned v1 | See `docs/02-engines/skills-plugins-connectors.md`. |
| Connectors for external services | Planned v1 | See `docs/04-features/settings/connectors.md`. |
| Community / marketplace | Not in v1 | After trust model stabilizes. |
| Sandboxed plugin runtime (Python sidecar) | TBD | Tied to the security model. |

## 6. Memory and context

The platform's portable knowledge.

| Feature | Status | Notes |
|---|---|---|
| Workspace-scoped memory | Planned v1 | |
| User-scoped memory (across workspaces) | Planned v1 | |
| Session memory (ephemeral, portable) | Planned v1 | |
| Structured handoff between sessions / models | Planned v1 | |
| Memory redaction / exclusion rules | Planned v1 | See `docs/ai/security.md`. |
| Cross-model memory portability | Planned v1 | No vendor lock-in. |
| Encrypted-at-rest memory | TBD | Depends on local storage choice. |

## 6b. Workspace convention (unified namespace)

The single folder/file convention that replaces `.opencode` / `.agents` / `.claudecode` / etc. The folder is `.aladham/` at the project root; the `*` is the convention, not the name. Storage is split into **project scope** and **user scope** per `0008-project-vs-user-scope.md`.

| Feature | Status | Notes |
|---|---|---|
| `AGENTS.md` at the project root as unified AI settings | Planned v1 | Universal context. |
| **`.aladham/`** at the project root as the project-scope namespace (skills, MCPs, plugins, prompts, hooks, agents) | Planned v1 | Folder name locked. Sub-paths reserved. See `0007-brand-and-namespace.md`. |
| Skills folder and discovery (`.aladham/skills/`) | Planned v1 | |
| MCPs folder and discovery (`.aladham/mcps/`) | Planned v1 | |
| Plugins folder and discovery (`.aladham/plugins/`) | Planned v1 | |
| Prompts / templates folder (`.aladham/prompts/`) | TBD | |
| Hooks folder (`.aladham/hooks/`) | TBD | |
| Project-local working state (`.aladham/local/`, gitignored) | Planned v1 | Indexes, caches, scratch. See `0008`. |
| **User scope** (`~/Library/Application Support/aladham/`) | Planned v1 | API keys, user-level skills/MCPs, preferences, cross-workspace memory, account state. See `0008`. |
| Project-wins precedence rule on name conflicts | Planned v1 | See `0008`. |
| First-open migration prompt for project requirements | Planned v1 | See `0008`. |
| Convention is portable across providers | Planned v1 | Users coming from other tools can migrate. |
| Convention is portable across coding agents | Planned v1 | All switchable backends read from the same folder. |
| Convention is portable across model providers | Planned v1 | No provider-specific conventions bleed in. |
| **Migration tooling from other conventions** (`.opencode`, `.agents`, `.claudecode`, …) | Not in v1 | After v1 is stable. |

## 6c. GitHub integration

The user can sign in with GitHub, use GitHub as a model source, and manage branches and PRs from the IDE.

| Feature | Status | Notes |
|---|---|---|
| GitHub OAuth sign-in | Planned v1 | Augments Auth0 with a per-account GitHub connection. |
| GitHub as a model source (GitHub Models) | TBD | Confirmed direction; specifics TBD. |
| Branch management in the IDE | Planned v1 | Create, switch, merge, delete. |
| PR management in the IDE | Planned v1 | List, open, review, comment, merge. |
| GitHub Actions visibility | TBD | |
| Repo clone / init from inside Al Adham | Planned v1 | |
| GitHub-flavored markdown / code review | Planned v1 | |
| **GitHub auth separate from Auth0 account** | Planned v1 | One account can have zero or one GitHub connection. |

## 7. Settings (cross-surface)

Each setting group is a real product area. See `docs/04-features/settings/` for individual specs.

| Feature | Status | Notes |
|---|---|---|
| Account & identity settings | Planned v1 | `account.md` |
| Workspace settings | Planned v1 | `workspace.md` |
| **Models / providers settings** | Planned v1 | `models.md` — multi-provider. See `0004-multi-provider-model-gateway.md`. |
| **Coding agent switcher** | Planned v1 | See `0005-switchable-coding-agents.md`. |
| API key manager | Planned v1 | `api-key-manager.md` — multi-provider keys. |
| Connectors settings | Planned v1 | `connectors.md` |
| **Extensions / skills / MCPs manager** | Planned v1 | `extensions-manager.md` — click-to-install. |
| **GitHub integration settings** | Planned v1 | Sign in, models source, branch / PR. |

## 8. Distribution, update, release

| Feature | Status | Notes |
|---|---|---|
| Signed macOS installer | TBD | Required before public release. Signing mechanism TBD. |
| Auto-update channel | TBD | |
| Windows / Linux installers | **Not in v1** | Deferred. |
| Release notes in-product | Planned v1 | See `docs/03-platform/release-notes-tracker.md` (legacy) — to be rewritten. |
| Telemetry opt-in (or opt-out) | TBD | Must be configurable; default TBD. |
| Localization strategy | TBD | English first. |

## What is deliberately not in this list

- **Closed product description.** The product is open-ended; new features can be added without amending this doc.
- **Vendor-specific model names.** Models are a setting, not a feature.
- **Marketing-tier feature names.** This file describes capabilities, not positioning.

When in doubt, add the feature as `TBD` and link to `docs/08-known-unknowns/open-questions.md`.
