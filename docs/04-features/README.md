# 04 — Features

Per-feature specifications. Each feature gets its own folder or a clearly named file.

## Settings cluster (`settings/`)

The current feature work is concentrated in the settings surface.

| File | What it covers |
|---|---|
| `settings/account.md` | Account & identity settings. |
| `settings/workspace.md` | Workspace settings. |
| `settings/models.md` | Model selection and configuration. |
| `settings/api-key-manager.md` | API key storage, rotation, and management. |
| `settings/connectors.md` | Connectors configuration. |
| `settings/extensions-manager.md` | Extensions installation and management. |
| `settings/gap-analysis.md` | Gap analysis across the settings surface. |

## Adding a new feature

1. Create `04-features/<feature-slug>/`.
2. Add a `README.md` with: scope, user stories, surface changes, IPC impact, dependencies, open questions.
3. Link it from this file.
4. If it needs an ADR, create one under `07-decisions/` and link it from the feature README.
