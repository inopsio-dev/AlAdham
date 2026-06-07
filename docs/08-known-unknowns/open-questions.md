# Open Questions — Al Adham (new direction)

> This file tracks the open questions and assumptions for Al Adham in its current direction. It replaces the legacy clone-framed `open-questions-legacy.md`.
>
> Rule: **do not assume silently.** If something is not on the "Decided" list and is not "TBD" here, it is "unknown" — flag it before acting on it.

---

## Decided

These are the items that have been formally decided and are recorded in ADRs. Do not re-open them without writing a new ADR.

| Item | Decision | Source |
|---|---|---|
| OS target for v1 | macOS only | `docs/07-decisions/0002-v1-scope-and-identity.md` |
| Identity provider | Auth0 | `docs/07-decisions/0002-v1-scope-and-identity.md` |
| v1 account tier (entry) | Free live account | `docs/07-decisions/0002-v1-scope-and-identity.md` |
| v1 account tier (paid) | Go subscription (premium model providers) | `docs/07-decisions/0006-v1-pricing-and-tiers.md` |
| Free-tier default starter | Ollama cloud | `docs/07-decisions/0006-v1-pricing-and-tiers.md` |
| Core stack | Tauri v2 + React + Vite + Rust + Python sidecar | `docs/07-decisions/0001-tech-stack.md` |
| Product direction (2026+) | AI IDE first, autonomous, also desktop assistant, **unifying shell for fragmented AI tooling** | `docs/00-product/what-is-al-adham.md` |
| Unified workspace convention | One branded folder/file namespace; `AGENTS.md` at root as unified AI settings. **Folder name locked as `.aladham/`.** Project scope at `projectx/.aladham/`, user scope at `~/Library/Application Support/aladham/`. Project wins on name conflicts. | `docs/07-decisions/0003-unified-workspace-convention.md`, `docs/07-decisions/0007-brand-and-namespace.md`, `docs/07-decisions/0008-project-vs-user-scope.md` |
| Model gateway | Multi-provider, first-class v1: Anthropic, OpenAI, Kimi, DeepSeek, MiniMax, Ollama cloud | `docs/07-decisions/0004-multi-provider-model-gateway.md` |
| Coding agent backends | Switchable: Claude Code, OpenCode, Codex (and others over time) | `docs/07-decisions/0005-switchable-coding-agents.md` |
| Click-to-install | Skills, plugins, MCPs are installed from settings, not by hand-editing config | `docs/00-product/what-is-al-adham.md` |
| GitHub integration | In v1 — identity, models, branch / PR management | `docs/00-product/what-is-al-adham.md` |
| Project context substrate | `AGENTS.md` + `docs/` | `docs/00-product/overview.md` |
| Memory ownership | Workspace-owned, portable across models | `docs/00-product/overview.md` |

---

## TBD — needs a decision

These are the items that are not yet decided but will block v1 implementation if left unresolved. Each one says what is needed to unblock it.

### Unified workspace convention

- **Folder / file namespace name.** ✅ **Decided:** `.aladham/`. See `0007-brand-and-namespace.md`.
- **Project vs. user scope split.** ✅ **Decided:** two scopes. Project at `projectx/.aladham/`, user at `~/Library/Application Support/aladham/`. Project wins on name conflicts. See `0008-project-vs-user-scope.md`.
- **Top-level sub-paths inside `.aladham/`.** ✅ **Decided:** `skills/`, `mcps/`, `plugins/`, `prompts/`, `hooks/`, `agents/`, `local/`. See `0007` and `0008`.
- **File formats.** What does an Al Adham skill file look like? An MCP config? A prompt? *Unblocks:* the click-to-install flow, the skill format spec.
- **Sub-folder layout inside each top-level path** (e.g., what lives inside `.aladham/skills/`). *Unblocks:* the extension manager, the skills library.
- **`.opencode` / `.agents` / `.claudecode` compatibility in v1.** Whether Al Adham reads from those folders in v1, or only after the v1 stabilization. *Unblocks:* the migration story.

### Multi-provider model gateway

- **GitHub Models in v1.** Whether GitHub Models is a first-class provider in v1 or a later addition. *Unblocks:* the GitHub integration spec, the model settings spec.
- **Per-workspace default model.** Behavior when the user switches workspaces: does the model reset, persist, or get inherited? *Unblocks:* the model settings spec.
- **Provider routing / fallback policy.** Whether v1 supports automatic fallback if a provider fails, or if the user must switch manually. *Unblocks:* the gateway implementation.
- **Per-provider entitlements.** Which providers are free-tier-accessible vs. Go-subscription-only. (See `0006-v1-pricing-and-tiers.md` for the high-level split.) *Unblocks:* the model settings spec, the entitlements table.
- **Model capability surfacing.** How context window, tool support, and pricing differences are exposed to the user. *Unblocks:* the model picker UI.

### Switchable coding agents

- **BYO CLI vs. Al Adham-installed.** Whether the user brings their own installed Claude Code / OpenCode / Codex, or whether Al Adham installs and updates them. *Unblocks:* the install flow, the security model.
- **Per-workspace pin vs. global active.** Whether the active backend is a global setting or can be pinned per workspace. *Unblocks:* the settings spec.
- **Mixed backends in one task.** Whether a single task can mix backends (sub-task A on Claude Code, sub-task B on Codex) in v1. *Unblocks:* the cowork feature spec.
- **Custom backend registration.** Whether users can register a custom coding agent (e.g., a home-grown CLI) in v1. *Unblocks:* the trust model and the registration flow.
- **Backend version pinning.** Whether the user can pin a backend version per workspace. *Unblocks:* reproducibility.

### Pricing and tiers

- **Go subscription entitlements.** Exactly which providers and which usage limits are unlocked by the Go subscription beyond the Ollama cloud free starter. *Unblocks:* the entitlements table, the billing flow, the model settings spec.
- **Free-tier rate limits.** The per-user / per-day / per-month limits for the Ollama cloud free starter. *Unblocks:* the assistant surface error UX.
- **Per-workspace vs. per-account Go plan.** Whether the Go subscription is per-account (one user, all their workspaces) or per-workspace (a workspace can have a Go plan independent of who is signed in). *Unblocks:* the billing flow.
- **Trial / grace period for Go.** Whether v1 offers a free trial of the Go tier. *Unblocks:* the marketing / onboarding flow.

### GitHub integration

- **GitHub for models: GitHub Models or stored API keys or both.** Whether "GitHub for models" means GitHub Models (the hosted inference product), or the user can store model API keys in their GitHub account, or both. *Unblocks:* the GitHub integration spec, the model settings spec.
- **GitHub identity relationship with Auth0.** Whether GitHub sign-in can also act as the Auth0 login, or whether GitHub is a separate per-account connection used only for GitHub features. *Unblocks:* the auth flow.
- **Git integration depth in v1.** Read-only status/diff, or full write (commit, branch, push, PR). *Unblocks:* the git-related user flows.
- **GitHub Actions visibility.** Whether Actions are visible from the IDE in v1. *Unblocks:* the GitHub surface.
- **Gists / Issues / Projects.** Whether these are in v1. *Unblocks:* the GitHub surface scope.

### Skills / plugins / MCPs click-to-install

- **Install source: unified registry vs. per-provider aggregated list vs. both.** Whether Al Adham ships a unified registry of skills / plugins / MCPs, or aggregates from each provider's own registry, or both. *Unblocks:* the extensions manager, the install flow.
- **Submission flow.** How a third party submits a skill / plugin / MCP for inclusion. (Probably not in v1.) *Unblocks:* the marketplace story.
- **Sandbox model for non-MCP plugins.** Python sidecar permissions, OS-level sandboxing, or "do not support non-MCP plugins in v1." *Unblocks:* the security review.
- **Updates and version pinning.** Whether skills / plugins / MCPs auto-update, and whether the user can pin a version. *Unblocks:* the trust model.

### Identity & accounts

- **Tenant model in Auth0.** Single tenant vs. multi-tenant, organization concept, account-vs-user naming. *Unblocks:* the account settings spec and any org-aware features.
- **User data backend.** Where does the user's live account state live? (Auth0 holds identity; the *account state* — workspaces, memory, settings — needs a backend. TBD: which one, hosted where.) *Unblocks:* memory portability, multi-device support, the assistant surface.
- **Account deletion / data export policy.** GDPR-style rights and how the product honors them in v1. *Unblocks:* the public release checklist.

### Distribution

- **macOS installer signing.** Apple Developer ID, notarization, distribution channel (Mac App Store, direct download, Sparkle + DMG). *Unblocks:* public distribution.
- **Auto-update mechanism.** Tauri updater + signed channels, or a separate updater. *Unblocks:* the post-v1 maintenance story.

### AI IDE

- **Shell design.** The user is leading the design in a separate design phase. Layout, regions, keybindings, and visual language are not yet fixed in docs. *Unblocks:* the IDE implementation spec.
- **Editor core.** Fork of an OSS editor (e.g., Monaco, CodeMirror 6, TextMate), Tauri shell around an editor core, or built from scratch. *Unblocks:* the editor component.
- **Diff engine.** Library choice (e.g., a Rust diff crate) and how the diff integrates with the change feed. *Unblocks:* the change review flow.

### Agent runtime

- **Planning / tool-use loop.** Custom Python loop, an existing agent framework, or a hybrid. The orchestration sidecar is already decided in `0001-tech-stack.md`; this question is about what runs inside it. *Unblocks:* the cowork / multi-step task flow.
- **Sub-agent model.** Whether sub-agents share the same process / runtime, or run as separate workers. *Unblocks:* the cowork feature spec.
- **Local vs. hosted execution in v1.** v1 is local-only; the hosted / remote split is deferred. *Unblocks:* the autonomy layer spec.

### Platform

- **Telemetry / opt-in default.** Whether v1 ships with telemetry on or off, and what is collected. *Unblocks:* the public release checklist.
- **Localization strategy.** English only in v1, or also the user's primary language. *Unblocks:* the public release checklist.
- **Crash reporting.** Opt-in, opt-out, or off in v1. *Unblocks:* the public release checklist.

### Visual / design surface (v2+)

- Carried over from the legacy framing as a v2+ candidate. *Not in v1 scope.* Keep it on the list so we do not accidentally build it.

---

## Unknown — cannot be verified from current docs

These items are not answerable from the current docs alone. They need either external input (e.g., a third-party API contract), or a working spike.

- Exact Auth0 tenant configuration in production.
- The cost model for free accounts (rate limits, model access tier, etc.).
- The signing identity and notarization workflow for the user's specific Apple Developer account.

---

## Working assumptions (until better evidence)

These are assumptions the product and engineering can build on until a decision is made. If an assumption turns out to be wrong, the affected doc must be updated and the assumption moved to "Decided" or "TBD."

- The Auth0 free tier is sufficient for v1 sign-in (no need to provision a custom auth backend in v1).
- v1 ships English-only.
- Telemetry is opt-out in v1, with a clear in-product toggle (subject to the platform decision above).
- The IDE uses the same Tauri webview as the rest of the app; no separate Electron-style child process for the editor.
- All v1 autonomous actions are local; no remote execution in v1.

---

## How to use this file

- When you decide an item: move it to "Decided" with a link to the ADR, and update the affected docs.
- When you spot a new open question: add it under the right category with what is needed to unblock it.
- When an assumption turns out to be wrong: update the affected docs, and either move it to "Decided" (with a new ADR) or keep it "TBD" with the new evidence.
- Quarterly (or before each release): review "TBD" and "Unknown" sections; promote what is now known, drop what is no longer relevant.
