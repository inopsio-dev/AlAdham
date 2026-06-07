# MIGRATION — docs reorganization

This file records the path changes from the previous flat `docs/` layout to the new domain-grouped layout. Use it to update any external links, bookmarks, or references.

## Mapping

| Old path | New path |
|---|---|
| `docs/00-product-overview.md` | `docs/00-product/overview.md` |
| `docs/01-what-adham-desktop-does.md` | `docs/00-product/what-is-al-adham.md` |
| `docs/02-supported-surfaces.md` | `docs/00-product/supported-surfaces.md` |
| `docs/03-feature-inventory.md` | `docs/00-product/feature-inventory.md` |
| `docs/04-user-flows.md` | `docs/00-product/user-flows.md` |
| `docs/05-mcp-and-server-model.md` | `docs/01-architecture/mcp-and-server-model.md` |
| `docs/06-desktop-extensions.md` | `docs/01-architecture/desktop-extensions.md` |
| `docs/07-config-schema.md` | `docs/01-architecture/config-schema.md` |
| `docs/08-files-folders-and-permissions.md` | `docs/01-architecture/files-folders-and-permissions.md` |
| `docs/09-task-engine-cowork.md` | `docs/02-engines/task-engine-cowork.md` |
| `docs/10-skills-plugins-connectors.md` | `docs/02-engines/skills-plugins-connectors.md` |
| `docs/11-artifacts-and-file-generation.md` | `docs/02-engines/artifacts-and-file-generation.md` |
| `docs/12-auth-subscriptions-and-plans.md` | `docs/03-platform/auth-subscriptions-and-plans.md` |
| `docs/13-release-notes-tracker.md` | `docs/03-platform/release-notes-tracker.md` |
| `docs/14-known-unknowns.md` | `docs/08-known-unknowns/open-questions.md` |
| `docs/15-clone-architecture.md` | `docs/01-architecture/clone-architecture.md` |
| `docs/16-build-phases.md` | `docs/06-operations/build-phases.md` |
| `docs/17-adham-desktop-tech-spec.md` | `docs/01-architecture/tech-spec.md` |
| `docs/19-ipc-contract-definitions.md` | `docs/05-ipc/definitions.md` |
| `docs/desktop-build-with.md` | `docs/06-operations/desktop-build-with.md` |
| `docs/feat-004-account-settings.md` | `docs/04-features/settings/account.md` |
| `docs/feat-008-workspace-settings.md` | `docs/04-features/settings/workspace.md` |
| `docs/feat-009-models-settings.md` | `docs/04-features/settings/models.md` |
| `docs/feature-settings-api-key-manager.md` | `docs/04-features/settings/api-key-manager.md` |
| `docs/feature-settings-connectors.md` | `docs/04-features/settings/connectors.md` |
| `docs/feature-settings-extensions-manager.md` | `docs/04-features/settings/extensions-manager.md` |
| `docs/ipc-contract-specs.md` | `docs/05-ipc/specs.md` |
| `docs/monorepo-structure.md` | `docs/06-operations/monorepo-structure.md` |
| `docs/settings-gap-analysis.md` | `docs/04-features/settings/gap-analysis.md` |
| `docs/tech-stack-decision.md` | `docs/07-decisions/0001-tech-stack.md` |

## Round 2 — `00-product/` reframe (2026+)

The product direction changed: from "Claude Desktop clone" to "AI IDE-first autonomous desktop platform." The previous framing is preserved as `*-legacy.md` and the new direction lives at the canonical filenames.

| Old path | New path | Notes |
|---|---|---|
| `docs/00-product/what-is-al-adham.md` | `docs/00-product/what-is-al-adham-legacy.md` | Renamed to make room for the new direction. |
| `docs/00-product/what-is-al-adham.md` (new) | `docs/00-product/what-is-al-adham.md` | New positioning. |
| `docs/00-product/overview.md` | `docs/00-product/overview-legacy.md` | Renamed. |
| `docs/00-product/overview.md` (new) | `docs/00-product/overview.md` | New one-page summary. |
| `docs/00-product/supported-surfaces.md` | `docs/00-product/supported-surfaces-legacy.md` | Renamed. |
| `docs/00-product/supported-surfaces.md` (new) | `docs/00-product/supported-surfaces.md` | Desktop-first, IDE as first surface. |
| `docs/00-product/feature-inventory.md` | `docs/00-product/feature-inventory-legacy.md` | Renamed. |
| `docs/00-product/feature-inventory.md` (new) | `docs/00-product/feature-inventory.md` | Capability groups, IDE-first. |
| `docs/00-product/user-flows.md` | `docs/00-product/user-flows-legacy.md` | Renamed. |
| `docs/00-product/user-flows.md` (new) | `docs/00-product/user-flows.md` | IDE-first flows. |

If a doc references one of the old paths in this folder, update it to the new filename. Legacy references should point to the `*-legacy.md` variant.

## Round 3 — v1 decisions (2026-06-07)

Three product decisions locked in and recorded in `0002-v1-scope-and-identity.md`. They are reflected in the canonical product docs and in `08-known-unknowns/open-questions.md` (which itself was rebuilt for the new direction).

| Concern | Decision | Where it lands |
|---|---|---|
| OS target for v1 | macOS only | `00-product/supported-surfaces.md`, `00-product/overview.md`, `00-product/what-is-al-adham.md`, `00-product/feature-inventory.md` |
| Identity provider | Auth0 | Same four files; plus a future rewrite of `03-platform/auth-subscriptions-and-plans.md` and `04-features/settings/account.md` |
| Account tier | Free live account | Same four files; same future rewrite |

The `08-known-unknowns/open-questions.md` file was renamed to `open-questions-legacy.md` (clone-framed) and a new `open-questions.md` was written that lists current TBDs, the new "Decided" set, and working assumptions.

| Old path | New path |
|---|---|
| `docs/08-known-unknowns/open-questions.md` | `docs/08-known-unknowns/open-questions-legacy.md` |
| `docs/08-known-unknowns/open-questions.md` (new) | `docs/08-known-unknowns/open-questions.md` |

A new ADR was added: `docs/07-decisions/0002-v1-scope-and-identity.md`. `0001-tech-stack.md` is unchanged and remains immutable for everything except the distribution-scope line, which is now partially superseded for v1 only.

## Round 4 — unification, multi-provider, switchable agents, pricing (2026-06-07)

The product direction is sharpened: Al Adham is the **unifying shell for fragmented AI tooling**. Four new ADRs were added, and the canonical product docs (`00-product/*.md`) were updated to reflect unification, the multi-provider gateway, the switchable coding agents, the click-to-install story, the Go subscription pricing tier, and the GitHub integration. Several TBDs were added to `08-known-unknowns/open-questions.md`.

| ADR | Decision |
|---|---|
| `docs/07-decisions/0003-unified-workspace-convention.md` | One branded folder/file namespace; `AGENTS.md` at the project root as the unified AI settings file. The unifying-shell foundation. |
| `docs/07-decisions/0004-multi-provider-model-gateway.md` | Multi-provider gateway with Anthropic, OpenAI, Kimi, DeepSeek, MiniMax, Ollama cloud as first-class v1 providers. |
| `docs/07-decisions/0005-switchable-coding-agents.md` | Switchable coding agent backends: Claude Code, OpenCode, Codex in v1. Al Adham owns the shell. |
| `docs/07-decisions/0006-v1-pricing-and-tiers.md` | Two tiers in v1: free live account (Ollama cloud as the base starter) and Go subscription (premium model providers). |

Updated docs:

| File | What changed |
|---|---|
| `docs/00-product/what-is-al-adham.md` | Added "Why Al Adham exists" (unification); expanded v1 scope with the new decisions. |
| `docs/00-product/overview.md` | Stack table and v1-vs-later table reflect the new model gateway, coding agent switcher, Go subscription, and GitHub integration. |
| `docs/00-product/supported-surfaces.md` | Settings is a first-class install surface; coding agent switcher, multi-provider model picker, click-to-install, GitHub integration called out. |
| `docs/00-product/feature-inventory.md` | New capability groups: 4b (model gateway), 4c (coding agent backends), 6b (workspace convention), 6c (GitHub integration). |
| `docs/00-product/user-flows.md` | New flows: 9 (pick a model provider), 10 (switch coding agent), 11 (click-to-install), 12 (GitHub integration). |
| `docs/08-known-unknowns/open-questions.md` | TBDs added for: folder name, exact sub-folder layout, file formats, compatibility with `.opencode` / `.agents` / `.claudecode`; GitHub Models; per-workspace default model; provider routing/fallback; entitlements; BYO CLI vs. Al Adham-installed coding agents; per-workspace pinning; mixed backends; custom backend registration; Go subscription entitlements; free-tier rate limits; per-workspace vs. per-account Go plan; GitHub for models interpretation; GitHub identity relationship with Auth0; install source for click-to-install. |

`0001-tech-stack.md` and `0002-v1-scope-and-identity.md` remain unchanged. The new ADRs inherit from them.

## Round 5 — brand and namespace locked (2026-06-07)

The folder-name TBD is resolved. Brand and namespace decisions are now codified.

| Decision | Value | Source |
|---|---|---|
| Workspace convention folder | **`.aladham/`** at the project root | `0003-unified-workspace-convention.md` (updated) + `0007-brand-and-namespace.md` (new) |
| Brand wordmark | `aladham` (lowercase, one word) | `0007-brand-and-namespace.md` |
| Display name | "Al Adham" + `aladham` wordmark (dual display) | `0007-brand-and-namespace.md` |
| CLI / package | `aladham` | `0007-brand-and-namespace.md` |
| Config namespace | `aladham.*` | `0007-brand-and-namespace.md` |
| Env-var prefix | `ALADHAM_` | `0007-brand-and-namespace.md` |
| Project directory | `al-adham/` (kebab-case; filesystem convention) | `0007-brand-and-namespace.md` |
| Reserved sub-paths in `.aladham/` | `skills/`, `mcps/`, `plugins/`, `prompts/`, `hooks/`, `agents/`, `state/` | `0007-brand-and-namespace.md` |

Updated docs:

| File | What changed |
|---|---|
| `docs/00-product/what-is-al-adham.md` | "A unified workspace convention" item now names `.aladham/`. v1 scope table links both `0003` and `0007`. TBD list marks folder name resolved. |
| `docs/00-product/overview.md` | Stack table row for workspace convention now names `.aladham/`. |
| `docs/00-product/supported-surfaces.md` | "Minimum v1 implementation map" now names `.aladham/`. |
| `docs/00-product/feature-inventory.md` | 6b (workspace convention) section now names `.aladham/` and the reserved sub-paths. |
| `docs/00-product/user-flows.md` | Three flow expectations now reference `.aladham/` concretely. |
| `docs/07-decisions/0003-unified-workspace-convention.md` | Decision section now locks `.aladham/`. |
| `docs/07-decisions/0007-brand-and-namespace.md` | **New.** Codifies brand and namespace. |
| `docs/08-known-unknowns/open-questions.md` | Folder-name TBD marked resolved. |

`0001`, `0002`, `0004`, `0005`, `0006` remain unchanged.

## Round 6 — project vs. user scope (2026-06-07)

The "where does state live" question is now answered. Two scopes, one precedence rule.

| Decision | Value | Source |
|---|---|---|
| Project scope | `projectx/.aladham/` (version-controlled) + `.aladham/local/` (gitignored) | `0008-project-vs-user-scope.md` |
| User scope | `~/Library/Application Support/aladham/` (never version-controlled) | `0008-project-vs-user-scope.md` |
| Precedence | Project wins on name conflicts; both loaded if names differ | `0008-project-vs-user-scope.md` |
| Secrets | Live only at user level. Project references them by name. | `0008-project-vs-user-scope.md` |
| Memory | User-scoped by default; per-workspace memory is opt-in and lives in `.aladham/local/` | `0008-project-vs-user-scope.md` |
| First-open migration | Platform offers to install project requirements at user level | `0008-project-vs-user-scope.md` |

Updated docs:

| File | What changed |
|---|---|
| `docs/07-decisions/0003-unified-workspace-convention.md` | "Companion ADRs" header now includes `0008`. |
| `docs/07-decisions/0007-brand-and-namespace.md` | "Companion to" header now includes `0008`. Reserved-sub-paths table now distinguishes version-controlled vs. gitignored. |
| `docs/07-decisions/0008-project-vs-user-scope.md` | **New.** Codifies the two-scope model. |
| `docs/00-product/what-is-al-adham.md` | "A unified workspace convention" item now mentions both scopes and the precedence rule. v1 scope table updated. |
| `docs/00-product/feature-inventory.md` | 6b section now lists project-scope and user-scope sub-paths and the precedence rule. |
| `docs/00-product/supported-surfaces.md` | "Minimum v1 implementation map" item 8 now references both scopes and `0008`. |
| `docs/00-product/user-flows.md` | Cross-flow design rule 10 now names both scopes and `0008`. |
| `docs/08-known-unknowns/open-questions.md` | "Decided" row updated. Two-scope TBDs marked resolved. Remaining convention TBDs are file formats and sub-folder layout inside each top-level path. |

`0001`, `0002`, `0003`, `0004`, `0005`, `0006`, `0007` remain unchanged in their decision bodies (only cross-references added in `0003` and `0007`).

## Notes

- Filenames were normalized to plain kebab-case slugs (dropped the `NN-` numeric prefix and `feat-NNN-` / `feature-settings-` prefixes). Reading order is preserved at the folder level via the numeric prefix on the folder itself.
- No content was modified during the move. Subsequent edits are tracked in git.
- If a doc was renamed and you are reviewing an old PR/commit, the file is still findable by searching the old name in git history.
