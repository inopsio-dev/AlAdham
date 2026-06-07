# 0003 — Unified workspace convention

- **Status:** Accepted
- **Date:** 2026-06-07
- **Deciders:** Product owner
- **Inherits from:** `0001-tech-stack.md`, `0002-v1-scope-and-identity.md`
- **Companion ADRs:** `0007-brand-and-namespace.md` (defines `.aladham/` as the namespace), `0008-project-vs-user-scope.md` (defines project vs. user storage locations)

---

## Context

The AI tooling world is fragmented. Each provider invents its own project-rooted file and folder convention (Anthropic's `.claude/`, OpenCode's `.opencode/`, OpenAI's `.agents/`, etc.), and ships its own walled garden of skills, plugins, MCPs, prompts, and hooks. A user who wants to try multiple providers has to maintain multiple conventions in the same project, and switching providers is a migration, not a setting.

Al Adham's role is to be **the unifying shell** for that fragmentation. The user should be able to:

- Switch providers, coding agents, and skills without leaving the project.
- See all installed skills / MCPs / plugins in one place, regardless of which surface installed them.
- Migrate from another convention with minimal effort (post-v1).

The foundational decision that makes this possible is **the unified workspace convention** — one folder, one namespace, `AGENTS.md` at the root.

---

## Decision

Al Adham ships with **one branded workspace convention**:

1. **`AGENTS.md` lives at the project root** and is the **unified AI settings file** for that workspace. Every surface, every model, every coding agent reads from it.
2. **`.aladham/`** sits at the project root and is the **unified namespace** for all Al Adham-managed artifacts:
   - Skills
   - MCP server configurations
   - Plugins
   - Prompts / templates
   - Hooks
   - Anything else the platform extends with
3. **The convention is portable across providers, models, and coding agents.** No provider-specific file names bleed into the namespace.
4. **The convention is portable across surfaces.** The same folder is read by the IDE, the assistant, and the settings UI.
5. **Other conventions (`.opencode`, `.agents`, `.claudecode`, …) are not part of the v1 namespace.** Migration tooling to import from them is post-v1.

The folder name `.aladham/` is decided as part of the broader brand decision in `0007-brand-and-namespace.md`. It is a single-word, lowercase, dotfile-prefixed name, consistent with peer-tool conventions (`.opencode/`, `.claude/`, `.vscode/`, `.idea/`).

---

## Consequences

### Positive

- **One source of truth per workspace.** `AGENTS.md` and the unified folder together define the AI surface area of a project. No second-guessing where a skill lives.
- **Switching is a setting, not a migration.** Changing model provider, coding agent, or skill set does not move files around.
- **Discoverability.** A user can `ls` the project root and see exactly what AI artifacts exist.
- **Version-control friendly.** The convention lives in the project, so it can be checked in, reviewed, and shared with a team.
- **Surfaces share state by construction.** Because everything reads from the same folder, the IDE and the assistant cannot disagree about what is installed.

### Negative / risks

- **Cold start for users coming from another convention.** Users with existing `.opencode` / `.agents` / `.claudecode` setups must adopt the new convention. *Mitigation:* migration tooling is post-v1; the new convention is small and learnable.
- **A new convention is itself a choice the user is making.** Adoption is not free. *Mitigation:* the convention is intentionally simple and the AGENTS.md format is portable.
- **Risk of a "yet another folder" perception.** If the convention is poorly named, it adds to fragmentation rather than reducing it. *Mitigation:* the name will be chosen carefully and reviewed against the principles in `what-is-al-adham.md`.

### Operational

- The convention is a runtime contract: every surface and every extension loader reads from it. Adding a new artifact type means adding a sub-folder and a discovery path; it does not mean adding a new top-level namespace.
- `AGENTS.md` is the project's AI context, not the platform's. The platform's own docs (`docs/`) and the project's `AGENTS.md` are separate files for separate audiences.
- The convention must work in monorepos (multi-package repos) without forcing a single root choice. The exact sub-folder layout for monorepos is part of the layout TBD.

---

## Alternatives considered

- **Reuse one of the existing per-provider conventions** (e.g., `.claude/` or `.opencode/`). Rejected because Al Adham is its own product and is explicitly *not* a clone of any provider. Reusing a competitor's namespace sends the wrong signal and makes the unification story incoherent.
- **No project-rooted convention; everything lives in the user account.** Rejected because the whole point of `AGENTS.md` is that the project is the source of truth. Account-level state is for account-level things (identity, billing, history).
- **A flat folder with no `AGENTS.md`.** Rejected because `AGENTS.md` is the universal context substrate. Removing it would contradict `AGENTS.md`'s role at the repo root.
- **Multiple competing folders** (e.g., one for each provider). Rejected because that *recreates* the fragmentation Al Adham is supposed to unify.
