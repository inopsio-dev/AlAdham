# 0008 — Project scope vs. user scope

- **Status:** Accepted
- **Date:** 2026-06-07
- **Deciders:** Product owner
- **Inherits from:** `0001-tech-stack.md`, `0003-unified-workspace-convention.md`, `0007-brand-and-namespace.md`

---

## Context

The unified workspace convention in `0003` decides that `.aladham/` lives at the **project root**. But not everything AI-related belongs in the project: API keys must not be committed, personal preferences do not belong in a team repo, and cross-workspace memory should follow the user, not the repo.

A single-scope model ("everything in `.aladham/`") forces a bad choice: either commit secrets and personal state (unsafe) or scatter state across the user's home directory without a convention (fragmented, which is exactly what Al Adham is supposed to fix).

The same question has been answered elsewhere in the developer-tools world:

- **Git** — `.git/` is per-project; `~/.gitconfig` is per-user.
- **VS Code** — `.vscode/` is per-project (committed settings); `~/Library/Application Support/Code/User/` is per-user.
- **Cursor** — `.cursor/` is per-project; user settings live in the OS app-data dir.
- **Zed** — `.zed/` is per-project; user settings in the OS app-data dir.
- **JetBrains** — `.idea/` is per-project; user settings in the OS app-data dir.

The pattern is consistent: **project scope is committed, user scope is not, secrets live only in user scope.**

---

## Decision

Al Adham uses **two scopes** with a clear precedence rule.

### Project scope — `projectx/.aladham/`

Lives at the project root, version-controllable (with one exception below). Defines *this project*.

| Sub-path | Purpose | Checked in? |
|---|---|---|
| `AGENTS.md` (sibling of `.aladham/`) | Project's AI settings file. | Yes. |
| `.aladham/skills/` | Project skills. | Yes. |
| `.aladham/mcps/` | Project MCP server configurations. **Secrets by reference only.** | Yes (the configs, never the secrets). |
| `.aladham/plugins/` | Project plugins. | Yes. |
| `.aladham/prompts/` | Project prompts / templates. | Yes. |
| `.aladham/hooks/` | Project automation hooks. | Yes. |
| `.aladham/agents/` | Project agent definitions. | Yes. |
| `.aladham/local/` | Project-local working state: indexes, caches, build artifacts, per-workspace scratch. | **No** — gitignored. |

> The split of `.aladham/` (version-controlled) and `.aladham/local/` (gitignored) is itself a convention: anything that should travel with the repo lives at the top level; anything that should not, lives in `local/`.

### User scope — `~/Library/Application Support/aladham/`

Lives in the user's home directory. Defines *me, across all my projects*. Never version-controlled.

| Sub-path | Purpose |
|---|---|
| `keys/` | API keys and provider credentials. Encrypted at rest, OS keychain-backed where possible. |
| `skills/` | The "always available" set of skills. |
| `mcps/` | The "always available" set of MCPs. |
| `preferences/` | UI themes, keybindings, language, display name, etc. |
| `memory/` | Cross-workspace memory. Portable, model-agnostic. |
| `account/` | Account state, recent workspaces, recent chats, billing. |

The macOS path is `~/Library/Application Support/aladham/`. On other operating systems (when they land post-v1), the equivalent is the OS app-data directory. A user-facing alias of `~/.aladham/` may also be exposed for convenience, but the canonical store is the OS app-data path.

### Precedence rule

When the same name exists at both scopes:

1. **Project scope wins.** If `.aladham/skills/foo` exists in the project, the user's `~/.../aladham/skills/foo` (if any) is **not** used for this project.
2. **Both are loaded if names differ.** The settings UI shows both, labeled with their scope (`project:foo` vs. `user:foo`).
3. **Secrets never live in the project.** A project MCP config references a secret by name (e.g., `api_key_ref: anthropic-main`). The secret itself is at user level. The project never holds credentials.
4. **Memory is user-scoped by default.** Per-workspace memory is opt-in and lives in `.aladham/local/` (gitignored). Cross-workspace memory lives in `~/.../aladham/memory/`.
5. **First-open migration.** When the user opens a project for the first time, the platform detects project-scoped requirements (e.g., a missing skill, a missing MCP) and offers to install them at user level so the project works.

### `.gitignore` template

A `.gitignore` template is shipped with the convention that includes:

```
# Al Adham — project-local working state
.aladham/local/

# OS / editor noise (not Al Adham-specific)
.DS_Store
```

The template excludes only `.aladham/local/`. The rest of `.aladham/` is meant to be committed and shared.

---

## Consequences

### Positive

- **Two clear homes.** Users can `ls` each directory and understand what lives where. No "where do my keys go?" or "where does my theme live?".
- **Teams can share AI setup.** Clone the repo, run the project, the team has the same skills, MCPs, prompts, hooks, and `AGENTS.md`.
- **Personal state stays personal.** Themes, keybindings, API keys, and cross-workspace memory never leak into the repo.
- **Secrets are physically separated.** The project never holds credentials — it references them. The user's machine is the only place a key is stored.
- **The pattern is familiar.** Every developer who has used Git, VS Code, Cursor, Zed, or JetBrains has seen this split. We are not introducing a new mental model.
- **The unification story holds.** Both scopes follow the same naming rules (per `0007`) and the same convention. The user-facing mental model is "two folders, one wordmark, clear rules."

### Negative / risks

- **Two paths to explain.** Onboarding must teach both scopes. *Mitigation:* the precedence rule and the table above are part of the user-facing documentation; the IDE surfaces them in plain language.
- **The `local/` sub-folder is gitignored.** A user who is not paying attention may wonder why their "settings" disappear across machines. *Mitigation:* the platform tells the user what is local vs. shared, and the gitignore is generated with a comment.
- **First-open migration is a UX surface.** If the platform nags the user to install user-level dependencies on every new project clone, it will be annoying. *Mitigation:* the prompt is a single, dismissible action; the user can opt out globally.
- **Cross-platform paths diverge later.** When Windows / Linux ship, the user-scope path will be different (`%APPDATA%\aladham\`, `~/.config/aladham/`). *Mitigation:* the platform normalizes the path internally; the user never types the raw path.
- **A user could put secrets in `.aladham/` by mistake.** The convention says no; the user might do it anyway. *Mitigation:* the platform scans for likely-secret patterns on save and warns the user; secrets are flagged in the review queue.

### Operational

- The platform normalizes the user-scope path internally. The CLI exposes `aladham path user` and `aladham path project` for the user to inspect.
- A new project can be initialized with a template that creates `.aladham/`, the `.gitignore`, and a starter `AGENTS.md`.
- The settings UI surfaces both scopes: a "Project" tab and a "User" tab, with the precedence rule explained once at the top.

---

## Alternatives considered

- **Single scope (everything in `.aladham/`).** Rejected because it forces a bad trade-off between committing secrets and scattering personal state.
- **Single scope (everything in `~/.../aladham/`).** Rejected because the team cannot share AI setup, and the project is no longer self-describing.
- **Three scopes (project, team, user).** Deferred. The team scope can be added later as `org/team-scoped` if needed; v1 keeps it simple with two.
- **Project scope wins silently on conflict (no UI surfacing of the user-level version).** Rejected because the user should be able to see *why* a project skill is being used over their user-level one. Visibility is part of the precedence rule.
- **Secrets inside `.aladham/` encrypted at rest with a project-shared key.** Rejected because the key still has to live somewhere, and the project is no longer a clean "no secrets" boundary. The reference-by-name model is cleaner.
