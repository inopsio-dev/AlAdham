# 0005 — Switchable coding agent backends

- **Status:** Accepted
- **Date:** 2026-06-07
- **Deciders:** Product owner
- **Inherits from:** `0001-tech-stack.md`, `0002-v1-scope-and-identity.md`, `0003-unified-workspace-convention.md`, `0004-multi-provider-model-gateway.md`

---

## Context

Different coding agents (Claude Code, OpenCode, Codex, and others) have different strengths, model connections, and operational shapes. A user who wants to compare them — or use the best one per task — should not have to leave Al Adham to do it. Conversely, Al Adham's value is in **owning the shell**: the workspace context, the diff view, the approval queue, the memory, the agent panel. The coding agent is the "hands," not the shell.

This is the same separation that Zed's dev IDE makes: a single editor, multiple agent backends.

---

## Decision

Al Adham ships with **switchable coding agent backends** in v1:

1. **Al Adham owns the shell.** Workspace context, the change feed, the approval queue, the diff view, the agent panel, the memory, and the unified workspace convention are all owned by Al Adham.
2. **The coding agent backend is a pluggable component.** The user picks which one drives the "hands" of the agent.
3. **The first-class backends in v1 are:**
   - **Claude Code**
   - **OpenCode**
   - **Codex**
4. **The user can switch backends at runtime** without losing context, the current diff, or pending approvals. All backends write their edits into the same change feed.
5. **All backends read from the same workspace context** (`AGENTS.md` + the unified folder from `0003-unified-workspace-convention.md`) and the same tool registry (MCP, file ops, shell).
6. **The model a backend uses can come from the Al Adham model gateway** (`0004-multi-provider-model-gateway.md`) or from the backend's own connection. The gateway is the recommended path so the user keeps unified settings and entitlements.

The mechanics of *how* backends are installed (bring-your-own CLI vs. Al Adham-installed), per-workspace pinning, mixed backends in one task, and custom backend registration are tracked as TBDs in `docs/08-known-unknowns/open-questions.md` and are not part of this ADR.

---

## Consequences

### Positive

- **No backend lock-in.** The user can compare backends or switch when one has a regression, without leaving Al Adham.
- **Al Adham's value compounds.** Every improvement to the shell, the diff view, the memory, or the workspace context benefits every backend.
- **The user can mix and match.** Over time, the right tool for the right job is a setting, not a product choice.
- **Onboarding is easier.** A user who already uses Claude Code or Codex can adopt Al Adham as a shell without abandoning their preferred backend.

### Negative / risks

- **Backend inconsistency.** Each backend has its own tool format, error model, and lifecycle. *Mitigation:* a thin adapter layer per backend normalizes what Al Adham exposes to the user; the shell does not assume parity.
- **Capability heterogeneity.** A backend that does not support a particular MCP server or tool category is a gap the user will see. *Mitigation:* the tool registry is shared; backends that cannot use a tool are flagged, not silently dropped.
- **Trust expansion.** Three first-class backends means three trust boundaries (binary install, updates, permissions). *Mitigation:* the trust model is per-backend, declared explicitly, and visible in the settings UI; permissions are gated through the platform's approval flow.
- **Update coordination.** When a backend updates, the user must not lose work-in-progress. *Mitigation:* updates happen through the platform's update channel (or the user's package manager, if BYO) and never silently in the middle of an active task.

### Operational

- Backends are isolated from the Al Adham shell by a stable adapter contract. The shell talks to backends through the contract, not through a backend-specific API.
- A backend is responsible for: producing edits (diffs), calling tools, and consuming context. It is **not** responsible for: the IDE shell, the diff view, the approval queue, the file tree, the memory, or the cross-surface state.
- The first-class v1 list is documented; adding a new first-class backend after v1 requires a new ADR.

---

## Alternatives considered

- **Single backend, hardcoded** (e.g., Claude Code only). Rejected because it contradicts the "unifying shell" position and removes the user's choice.
- **Build our own coding agent from scratch.** Rejected for v1 because the v1 user explicitly wants Claude Code / OpenCode / Codex available, and building a competitive agent in v1 is a separate, larger workstream.
- **Multi-backend but with a primary "house" backend.** Rejected because it recreates a soft lock-in. The shell treats all backends symmetrically; the user's choice is the priority.
- **No switcher; the user opens a different product for each backend.** Rejected because that is the status quo Al Adham exists to replace.
