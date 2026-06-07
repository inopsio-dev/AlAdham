# 0007 — Brand and namespace

- **Status:** Accepted
- **Date:** 2026-06-07
- **Deciders:** Product owner
- **Companion to:** `0003-unified-workspace-convention.md`, `0008-project-vs-user-scope.md`

---

## Context

Al Adham is a brand. The brand name appears in many surfaces: a project directory, a CLI command, a package name, a config key, a UI title, a logo. If those surfaces each pick their own convention, the brand fragments before the product even ships.

The user's brand statement:

- **Brand wordmark:** `aladham`
- **Brand meaning (Arabic):** "al-adham" (الأدهم) — the black horse with blue eyes, a classical-Arabic reference to a prized dark-coated horse.
- **Display name:** "Al Adham" (title case) alongside the `aladham` wordmark.

The brand is also product-defining: Al Adham does AI. The brand identity and the workspace convention come from the same place. This ADR locks them together.

---

## Decision

### Brand

| Surface | Form | Notes |
|---|---|---|
| Brand wordmark | `aladham` | One word, lowercase. Used in code, config, CLI, packages, and the wordmark/logo. |
| Display name (UI titles, About, marketing) | "Al Adham" | Title case for human reading. |
| Dual display (preferred) | "Al Adham" + `aladham` wordmark | Both forms appear together in human-facing surfaces (e.g., About panel, splash, settings header). |
| Logo / visual mark | The blue-eyed black horse | Visual identity design. Final asset TBD; brand mark concept locked. |
| Domain | TBD | Out of scope for this ADR. |

### Namespace

| Surface | Form | Notes |
|---|---|---|
| Project directory (filesystem) | `al-adham/` | Kebab-case is the filesystem-friendly convention. Used for the GitHub repo name, the project root, and any directory that must follow filesystem rules. |
| Workspace convention folder (project-rooted) | `.aladham/` | One word, lowercase, dotfile-prefixed. Per `0003-unified-workspace-convention.md`. |
| CLI command | `aladham` | Lowercase, no separators. The user types `aladham …` from the terminal. |
| Package name | `aladham` | Lowercase, no separators. Used on npm, crates.io, PyPI (for the Python sidecar), and any registry. |
| Config namespace | `aladham.*` | Used in config files (e.g., `aladham.models`, `aladham.agents`). |
| Env-var prefix | `ALADHAM_` | Uppercase, underscore-separated (env-var convention). |
| URL / API path prefix | `/aladham/v1/...` | Lowercase, kebab-on-the-wire, versioned. |
| macOS bundle ID | `ai.aladham.app` | Reverse-DNS, lowercase. `ai.` because the brand is in the AI category. Final component and signing identity confirmed at sign-time. |
| npm scope (if needed) | `@aladham` | Lowercase, no separators. |

### Reserved sub-paths inside `.aladham/`

The folder's internal layout is not finalized in this ADR (it is part of the workspace-convention TBD), but the **top-level sub-paths** are reserved by name so they are not accidentally reused:

| Sub-path | Purpose | Version-controlled? |
|---|---|---|
| `.aladham/skills/` | Project skills. | Yes. |
| `.aladham/mcps/` | Project MCP server configurations. Secrets by reference only. | Yes (the configs, never the secrets). |
| `.aladham/plugins/` | Project plugins. | Yes. |
| `.aladham/prompts/` | Project prompts / templates. | Yes. |
| `.aladham/hooks/` | Project automation hooks. | Yes. |
| `.aladham/agents/` | Project agent definitions. | Yes. |
| `.aladham/local/` | Project-local working state (indexes, caches, scratch). | **No** (gitignored). |

The split between version-controlled sub-paths and `.aladham/local/` is codified in `0008-project-vs-user-scope.md`, which also defines the user-scope path and the precedence rule.

The exact sub-folder layout and file formats are TBDs in `docs/08-known-unknowns/open-questions.md`.

---

## Consequences

### Positive

- **One wordmark, one namespace.** Every surface agrees on what to call the product. No "is it aladham, al-adham, Al Adham, or ADHAM?" debate at every touchpoint.
- **The wordmark matches the folder.** `.aladham/` reads as the brand the moment a user runs `ls` in a project.
- **The CLI and the package name share the form.** Users can install the package and invoke the CLI with the same string.
- **Reversibility is bounded.** Changing the brand in v1 is a large change; locking it now means the cost of changing later is a one-time migration, not a thousand small inconsistencies.

### Negative / risks

- **Brand changes are expensive.** If the brand is later changed (rebrand, trademark issue, etc.), every artifact that uses the wordmark must change. *Mitigation:* the wordmark is concentrated; the cost is a single sweep.
- **Trademark check is not in this ADR.** Before v1 ships, the user should confirm no trademark conflict exists for `aladham` in the AI category. *Mitigation:* flagged as an "Unknown" item in `open-questions.md` and a pre-release checklist item.
- **Mixed-case usage in docs.** The dual display ("Al Adham" + `aladham`) requires the team to be deliberate. *Mitigation:* this ADR is the rule; new docs follow it.

### Operational

- Every new doc, config key, package, or CLI subcommand must use the canonical forms above. Code review should check for accidental variants (`al-adham`, `alAdham`, `ALADHAM` in non-env-var contexts, etc.).
- The legacy `*-legacy.md` files keep their original names; they are not renamed. Legacy content remains traceable.
- The brand asset (logo, wordmark) is a design deliverable. Implementation of the visual mark is a separate workstream; this ADR only locks the brand *concept* and the *naming* — not the pixel-level design.

---

## Alternatives considered

- **Use `al-adham` everywhere (kebab-case wordmark).** Rejected because the wordmark is meant to be a single token (`aladham`). Kebab-case is for filesystem paths and URLs, not the wordmark.
- **Use `AlAdham` (PascalCase) or `alAdham` (camelCase) as the wordmark.** Rejected for non-AI audiences. PascalCase / camelCase read as code identifiers, not as a brand.
- **No wordmark; only "Al Adham" (title case).** Rejected because the wordmark is what shows up in CLI, packages, config keys, and the dotfile folder. Title case doesn't work in those contexts.
- **Different names for different surfaces** (e.g., `AlAdham` for npm, `al-adham` for the directory, `aladham.ai` for marketing). Rejected because it recreates the very fragmentation the product exists to unify.
