# Al Adham — Documentation

This directory is the source of truth for the Al Adham product, architecture, and engineering decisions.

The top-level `AGENTS.md` (one level up) is the operational rulebook. The folders below are the long-form reference. The `ai/` subfolder contains a thin, agent-curated distillation of the same content.

## Layout

| Folder | Purpose | Read when |
|---|---|---|
| `00-product/` | What Al Adham is, who it serves, which surfaces exist, what features ship, and the user journeys. | You need product context, scope, or user behavior. |
| `01-architecture/` | System shape, clones, tech spec, MCP/server model, desktop extensions, config schema, filesystem layout. | You are designing, reviewing, or changing system structure. |
| `02-engines/` | Runtime subsystems: task engine, skills/plugins/connectors, artifact generation. | You are touching how work gets executed or extended. |
| `03-platform/` | Cross-cutting concerns: auth, subscriptions, release notes. | You are touching identity, billing, or release process. |
| `04-features/` | Per-feature specifications. `settings/` is the current cluster. | You are implementing, reviewing, or testing a specific feature. |
| `05-ipc/` | Host ↔ UI ↔ workers contract definitions and specs. | You are adding, changing, or debugging a cross-process boundary. |
| `06-operations/` | Build phases, desktop build instructions, monorepo layout. | You are building, packaging, or shipping. |
| `07-decisions/` | Architecture Decision Records (ADRs). | You need to know *why* a decision was made, or you are proposing a new one. |
| `08-known-unknowns/` | Open questions, risks, and assumptions. | You are about to commit to work that depends on something unresolved. |
| `ai/` | Agent-facing condensed rules (referenced by `AGENTS.md`). | You are an AI agent working on Al Adham. |
| `archive/` | Superseded or historical drafts. | Rarely. Confirm a doc is actually obsolete before deleting it. |

## Conventions

- **Numbered prefixes** on top-level folders set reading order. Inside a folder, files use plain kebab-case slugs.
- **One concern per file.** If a file exceeds ~500 lines, split it.
- **Links between docs** use repo-relative paths (`./other.md`, `../01-architecture/...`).
- **ADRs are immutable.** Supersede with a new ADR that links the old one. Never edit a past ADR in place.
- **`ai/` is curated, not auto-generated.** Keep it short and rule-shaped. Detailed content lives in the matching domain folder.

## Maintenance

- New feature? Create `04-features/<feature-slug>/README.md` and link from `04-features/README.md`.
- New decision? Create `07-decisions/NNNN-short-title.md` following the ADR template.
- Moved or renamed a file? Update `MIGRATION.md` (legacy mapping) and any internal links.
- Added a new domain? Update this README's layout table and the `AGENTS.md` references if relevant.
