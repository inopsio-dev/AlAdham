# User Flows

> The journeys Al Adham must support, IDE-first. Each flow names the entry point, the surfaces it touches, the expected user actions, and the expected system behavior. Legacy framing: `user-flows-legacy.md`.

## Flow map

The flows below are ordered roughly by how a new user encounters the product. The IDE is the anchor; the assistant and autonomy layer are reached from it. The flows marked with **(unification)** are the ones that make Al Adham different from a single-provider AI IDE.

1. Install, sign in, open the IDE.
2. Open or create a workspace.
3. Follow a code change (the IDE's core flow).
4. Ask the agent to make a change.
5. Review and approve agent work.
6. Escalate to a longer conversation (chat).
7. Run a multi-step task (cowork).
8. Install and use an extension / skill / connector.
9. **Pick a model provider (unification).**
10. **Switch the coding agent backend (unification).**
11. **Click-to-install a skill, plugin, or MCP (unification).**
12. **Connect GitHub, use a GitHub model, open a PR (unification).**
13. Manage settings (account, models, API keys, workspace, extensions).
14. Hand off work between surfaces (IDE ↔ chat, chat → scheduled task, etc.).

---

## 1. Install, sign in, open the IDE

**Entry point.** Download page (TBD) → installer → first run.

**Surfaces touched.** Platform (install, identity), AI IDE (default landing).

**User actions.**

- Download the app for the current OS.
- Install and launch.
- Sign in or create an account.
- Land directly in the IDE with a default workspace (TBD: empty state vs. recent workspace).

**System expectations.**

- First-run is fast and frictionless.
- The IDE is the default landing surface, not chat.
- Account state and plan are available before any work begins.
- Permissions prompts (filesystem, network) are minimal at first; additional ones are requested just-in-time.

**TBD.** Sign-in providers (email magic link, OAuth, etc.), local-only mode.

## 2. Open or create a workspace

**Entry point.** IDE empty state, menu, or command palette.

**Surfaces touched.** AI IDE, Platform (context loader, memory).

**User actions.**

- Pick an existing folder on disk.
- Or initialize a new project from a template (TBD).
- Or clone a repository (TBD in v1).

**System expectations.**

- The chosen folder becomes the workspace root.
- The platform reads `AGENTS.md` (if present) and surfaces the relevant `docs/` content to every surface.
- Memory is bound to the workspace, not the user account alone.
- File tree loads incrementally.

**TBD.** How aggressive the context loader is on large workspaces; whether there is a workspace chooser UI distinct from "open folder."

## 3. Follow a code change (the IDE's core flow)

> This is the v1 promise. The user is here to *see* what changed, *understand* it, and *act* on it.

**Entry point.** A pending change appears in the IDE (from the agent, a teammate, a tool, or a manual edit), or the user opens the diff view directly.

**Surfaces touched.** AI IDE (diff view, file tree, history, status).

**User actions.**

- See a list of changed files and an at-a-glance diff.
- Open a single file's diff and step through hunks.
- Read the agent's stated intent / commit message / change rationale.
- Accept, reject, or modify the change.
- Compare against the previous state at any time.

**System expectations.**

- The diff view is fast on large changes.
- The user's source of truth is "what is on disk" plus "what is pending." No hidden intermediate state.
- Change history is per-file and per-session, with rollback.
- The agent's intent is visible *next to* the change, not in a separate chat.

**TBD.** Whether the IDE ships a "change feed" (a stream of pending changes) as a primary navigation surface.

## 4. Ask the agent to make a change

**Entry point.** Agent panel in the IDE, or a command / shortcut in the editor.

**Surfaces touched.** AI IDE (agent panel), Autonomy layer.

**User actions.**

- Describe the change in natural language, with the current file / selection as implicit context.
- Watch the agent propose a plan or a direct edit.
- Inspect, refine, or cancel before the change is applied.

**System expectations.**

- The agent reads the relevant files, not the whole workspace, by default.
- Plan-first behavior is on by default for non-trivial changes.
- The proposed change appears in the same diff view as any other change (Flow 3).
- The user can always see and override the agent's tool calls.

**TBD.** How the agent panel handles multi-file refactors; how it surfaces tool invocations.

## 5. Review and approve agent work

**Entry point.** Approval queue, change feed, or notification.

**Surfaces touched.** AI IDE (approvals, diff), Autonomy layer (audit).

**User actions.**

- See a queue of pending agent actions.
- Approve, reject, or modify each.
- Bulk-approve low-risk changes (TBD: how low is "low risk"?).
- Roll back an entire agent session.

**System expectations.**

- Destructive or sensitive actions always require explicit approval.
- Every approved action is logged with the agent's reasoning and the relevant context.
- Rollback restores the workspace to a previous known state.

**TBD.** What counts as "sensitive" — must be configurable per workspace.

## 6. Escalate to a longer conversation (chat)

**Entry point.** "Open in chat" from the IDE, or switching to the assistant surface.

**Surfaces touched.** Desktop assistant, AI IDE (handoff back).

**User actions.**

- Move the current code context (file, selection, pending changes) into a chat thread.
- Have a multi-turn conversation that may or may not produce code changes.
- Hand the conversation back to the IDE as one or more concrete changes.

**System expectations.**

- Context (open files, recent diffs, current task) is attached to the chat on handoff.
- If the agent produces a change during chat, it lands in the same approval queue (Flow 5).
- The user can move freely between surfaces without losing context.

**TBD.** How much of the IDE state is automatically included in the handoff bundle.

## 7. Run a multi-step task (cowork)

**Entry point.** "Run as task" from chat, or directly from the assistant surface.

**Surfaces touched.** Desktop assistant (task runner), Autonomy layer, AI IDE (deliverables).

**User actions.**

- Define a goal and a desired deliverable.
- Optionally pick inputs (files, plugins, skills).
- Watch progress and intermediate results.
- Review the final deliverable, accept, edit, or rerun.

**System expectations.**

- The task is a first-class object: it has a goal, a plan, a status, a log, and a result.
- Sub-tasks and sub-agents are visible, not hidden.
- The user can pause, resume, or cancel at any point.
- Deliverables from a task can be handed off into the IDE (a code change), into a file on disk, or into a new chat thread.

**TBD.** Scheduling of recurring tasks (likely v2); remote execution offload (not in v1).

## 8. Install and use an extension / skill / connector

**Entry point.** Settings → Extensions manager, or in-line "install to use this skill."

**Surfaces touched.** Settings (extensions), AI IDE, Desktop assistant (visibility).

**User actions.**

- Browse a curated list of available extensions / skills / connectors (or an aggregated view of multiple registries — TBD).
- Install, configure, and (where required) grant permissions — **one click** for the common case.
- See the extension in action inside the IDE or assistant surface.
- Disable or uninstall.

**System expectations.**

- MCP is the primary extension substrate.
- The user is shown what the extension can do *before* it runs, with a clear permission grant.
- Secrets are stored securely and never displayed in plaintext after entry.
- An extension cannot escalate beyond its declared capabilities.
- All installed extensions live under the **unified workspace convention** (`.aladham/` at the project root, one folder, one namespace), so the user can see them in the file tree and they survive workspace changes.

**TBD.** Source of the installable list (curated unified registry vs. aggregated per-provider registries vs. both); sandbox model for non-MCP plugins.

## 9. Pick a model provider (unification)

**Entry point.** Settings → Models, or an in-context model switcher in the agent panel.

**Surfaces touched.** Settings (models), AI IDE (agent panel), Desktop assistant (chat).

**User actions.**

- See the list of providers the user has access to: Anthropic, OpenAI, Kimi, DeepSeek, MiniMax, Ollama cloud, GitHub Models (TBD).
- Add an API key for any provider (or sign in if the provider supports OAuth, e.g., GitHub).
- Pick a default model for the workspace.
- Pick a different model for a specific chat or task without leaving the surface.

**System expectations.**

- Switching providers does not lose context, memory, or the current task.
- The model gateway abstracts provider APIs, so no surface has to know which provider it is talking to.
- The user can run the same task against two different providers to compare results.
- Provider-specific rate limits and errors are surfaced as provider errors, not as Al Adham errors.

**TBD.** Per-workspace vs. per-account default model; provider routing / fallback policy; how model capability differences (context window, tool support) are exposed to the user.

## 10. Switch the coding agent backend (unification)

**Entry point.** Settings → Coding agent, or a quick switcher in the agent panel.

**Surfaces touched.** Settings (coding agent), AI IDE (agent panel), Desktop assistant (task runner).

**User actions.**

- See the list of installed coding agent backends: Claude Code, OpenCode, Codex, and others.
- Pick the active backend.
- Send the current task to the new backend; the change feed and approval queue stay unified.

**System expectations.**

- Switching backends does not lose context, the current diff, or pending approvals.
- All backends write their edits into the same change feed; the user reviews and approves in one place.
- All backends consume the same workspace context (`AGENTS.md` + `.aladham/`).
- A backend can be uninstalled without affecting the user's other backends.

**TBD.** BYO CLI (user installs Claude Code / OpenCode / Codex) vs. Al Adham installs them on demand; what "installed" means in the file system (separate user-level installs vs. a per-workspace pin); whether the user can mix backends in the same task (sub-task A on Claude Code, sub-task B on Codex).

## 11. Click-to-install a skill, plugin, or MCP (unification)

**Entry point.** Settings → Extensions manager, or an in-line "install" link in a chat or agent response.

**Surfaces touched.** Settings (extensions), AI IDE, Desktop assistant.

**User actions.**

- Search or browse the available skills / plugins / MCPs.
- Click install.
- Grant any required permissions.
- Start using the installed item immediately — in the IDE, in chat, or in a task.

**System expectations.**

- One click for the common case (no manual config-file editing).
- The user sees what the item does and what permissions it requires *before* installing.
- Installed items are discoverable from the unified workspace folder (`.aladham/`), the file tree, and the relevant surface.
- Updates and uninstalls are also one click.

**TBD.** Unified registry vs. per-provider aggregated list; whether skills / plugins / MCPs are all discoverable in the same UI or in separate views; how the user submits a new skill / plugin / MCP for inclusion (out of v1).

## 12. Connect GitHub, use a GitHub model, open a PR (unification)

**Entry point.** Settings → Integrations → GitHub, or an in-context "open in IDE" action from a chat result.

**Surfaces touched.** Settings (integrations, models), AI IDE (Git panel, editor, agent panel).

**User actions.**

- Sign in with GitHub (OAuth).
- Optionally use **GitHub Models** as a model provider in the model gateway.
- Clone a repository into the workspace.
- Open a branch, make changes (with or without the agent), commit, push, open a PR.
- See PR list, review a PR, comment, merge — all from inside the IDE.

**System expectations.**

- The GitHub connection is per-account, separate from the Auth0 account.
- GitHub Models is one provider in the model gateway, treated like any other.
- Branch and PR operations are surfaced in the same diff/approval flow as agent edits.
- The user can review the agent's edits in the same review surface they use for human changes.

**TBD.** Whether "GitHub for models" is GitHub Models specifically or also includes API keys stored in GitHub; whether Actions visibility is in v1; whether Gists, Issues, Projects, etc. are in v1.

## 13. Manage settings

**Entry point.** Settings surface, opened from the shell.

**Surfaces touched.** Settings cluster.

**Groups.** Account, workspace, models, API keys, connectors, extensions. See `docs/04-features/settings/`.

**System expectations.**

- Each settings group is its own page, with consistent layout.
- Changes apply to the relevant surfaces immediately, with clear feedback.
- Sensitive values (API keys, secrets) are masked after entry.

## 14. Hand off work between surfaces

**Entry point.** "Send to …" actions inside any surface.

**Surfaces touched.** Any two of: AI IDE, Desktop assistant, Settings, future surfaces.

**System expectations.**

- Handoff bundles are explicit and inspectable: a small, named object containing the relevant files, current task, recent context, and result.
- A handoff is auditable: who triggered it, when, and what was included.
- The receiving surface opens the bundle, not a loose "go look at this."

**TBD.** Bundle schema, persistence, sharing across workspaces.

## Cross-flow design rules

These rules apply to every flow above and should govern UX and architecture decisions.

1. **Work moves between surfaces without losing context.**
2. **The IDE is the anchor.** Other surfaces reach into it, not the other way around.
3. **Autonomy is the means, not the goal.** The user can always see, override, and roll back.
4. **Destructive or external actions always need explicit approval.**
5. **Schedules, environments, and execution contexts are reusable patterns**, not hardcoded per surface.
6. **The user's source of truth is the file system.** The product reflects what is on disk, not a hidden state.
7. **Memory is workspace-owned and portable.** A workspace's memory is not tied to a single model or session.
8. **Unification is the point.** No flow should assume a single model, a single coding agent, or a single provider. Switching any of them mid-flow is normal usage.
9. **Settings is where unification becomes usable.** Every provider-, agent-, and extension-level choice is a setting, not a code change.
10. **The unified workspace convention is the namespace.** Skills, MCPs, plugins, and config live under `.aladham/` (project scope) or `~/Library/Application Support/aladham/` (user scope). Project wins on name conflicts. See `0008-project-vs-user-scope.md`.
