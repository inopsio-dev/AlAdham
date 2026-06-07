# What Al Adham Is

> Status: **new direction**. Supersedes the legacy clone framing in `what-is-al-adham-legacy.md`. TBDs are listed at the end; do not infer specifics from silence.

## Why Al Adham exists

The AI tooling world is fragmented. Every provider invents its own folder and file convention (`.opencode`, `.agents`, `.claudecode`, …), ships its own walled garden of skills, plugins, MCPs, and coding agents, and locks users into a single model and a single assistant.

Al Adham exists to **unify that fragmentation**. One installed application, one workspace convention, one place to install anything, one place to switch anything. The user is not committed to a single provider's files, skills, agents, or models — and the assistant is not committed to a single model or a single coding agent.

## One-line position

Al Adham is a **desktop AI software platform** that ships first as an **AI IDE for following code and changes**, grows to fill the **autonomous desktop assistant** role (in the spirit of Claude Desktop or OpenCode Desktop), and is **the unifying shell for fragmented AI tooling** — one workspace convention, one extension namespace, one place to install and switch models, agents, and skills.

It is explicitly **not a closed single description** — it is a product surface that will keep growing.

## What that means in practice

Al Adham is one installed desktop application. Inside it, the user gets:

1. **An AI IDE** — the first design surface. Built in the spirit of VS Code or Cursor, but AI-native. Its primary job is to let the user **follow code and changes** as the system (or the agent, or another contributor) modifies a project: see the diff, understand the intent, review the result, and act on it.
2. **A desktop assistant** — chat, cowork, and agentic task execution that the user can fall back to or escalate to from the IDE. This is the role Claude Desktop and OpenCode Desktop currently occupy; Al Adham covers it natively, not as a separate product.
3. **Autonomy** — built in, not bolted on. The same agent that helps in chat can also drive multi-step work in the IDE: edit files, run tasks, propose changes, wait for review, ship them.
4. **A unified workspace convention.** A single branded folder/file namespace (`.aladham/`) replaces the per-provider conventions. `AGENTS.md` at the project root is the universal AI settings file. Skills, MCPs, plugins, prompts, and hooks all live under that one namespace. Storage is split into **project scope** (`.aladham/` in the project, version-controlled) and **user scope** (`~/Library/Application Support/aladham/`, not). See `0008-project-vs-user-scope.md` for the precedence rule.
5. **A multi-provider model gateway.** The user picks which model is the "brain" from a single settings page. First-class providers in v1 are listed under "v1 scope" below.
6. **Switchable coding agents.** Like Zed's dev IDE, the user picks which coding agent backend drives the "hands" — Claude Code, OpenCode, Codex, and others — without leaving the shell.
7. **Click-to-install.** Skills, plugins, and MCPs are installed from inside Al Adham, not by hand-editing config files.
8. **GitHub integration.** Sign in with GitHub, use GitHub as a model source, manage branches and PRs from the IDE.
9. **An open feature surface.** The product is intentionally **not** defined by a single feature list. The architecture is built to absorb new capabilities over time without a rewrite.

## What Al Adham is not

- **Not a clone of any other product.** The legacy framing (Claude Desktop alternative) was an early direction and is preserved in `*-legacy.md` for reference. It is no longer the goal.
- **Not locked to a single provider's convention.** Al Adham has its own workspace convention; users coming from `.opencode`, `.agents`, `.claudecode`, etc. are not forced to live in those folders.
- **Not locked to a single model.** Multi-provider is a first-class feature, not a setting buried in a config file.
- **Not a chat app with an IDE tab.** The IDE is the *first* surface, not an optional one hidden behind chat.
- **Not a single-feature product.** It is a platform; new capabilities are expected, not exceptions.
- **Not tied to one vendor for skills / plugins / MCPs.** The extension namespace is unified; the discovery source is a separate decision (TBD).

## Core principles

These are non-negotiable. Every doc in this folder should be checkable against them.

- **Desktop-first.** The shell is a real installed application, not a website in a window. Stack: Tauri v2 + React + Vite + Rust, with optional Python sidecars (see `docs/01-architecture/tech-spec.md`).
- **Universal context.** Every surface reads from the same project context (`AGENTS.md` at the workspace root, plus docs in `docs/`). Nothing is local to one mode or one provider.
- **Portable memory.** Memory belongs to the workspace, not to one model or one conversation. It must move cleanly across models, sessions, and surfaces.
- **Skills are procedures, not magic.** Reusable task procedures (`docs/02-engines/skills-plugins-connectors.md`) are explicit, documented, and reviewable.
- **Agent workflows are first-class.** Multi-step and autonomous flows are product features, not experimental modes.
- **Plugins and connectors are trusted explicitly, not by default.** Trust, capability, and audit are part of the contract (see `docs/ai/security.md`).
- **The user stays in the loop.** Autonomy is the *means*, not the *goal*. Review, approval, and overrides are always available.
- **No vendor lock-in for the user.** Provider choice is a setting, not a commitment. Switching providers, coding agents, or extensions is normal usage, not a migration.

## Surfaces (current)

| Surface | Status | Purpose |
|---|---|---|
| AI IDE | **First design** | Follow code and changes; review agent work; ship changes. |
| Desktop assistant (chat / cowork) | Planned for v1 | Low-friction conversation, escalation path from the IDE, agentic task runs. |
| Settings (install + configure) | Planned for v1 | One place to install skills, MCPs, plugins; configure models, providers, coding agents, GitHub, account. |
| Extensions / plugins | Planned for v1 | Unified namespace; click-to-install from settings. |
| Skills library | Planned for v1 | Click-to-install reusable procedures. |
| MCP registry (user-facing) | Planned for v1 | Click-to-install MCP servers. |
| GitHub integration | Planned for v1 | Identity, models, branch / PR management. |
| Remote / hosted execution | TBD | Optional offload for long-running or heavy work. |

(Surface details, OS targets, and distribution channels live in `supported-surfaces.md`.)

## v1 scope (decided)

These are the v1 facts already locked in. They are captured formally in ADRs under `docs/07-decisions/`.

| Item | v1 decision | Source |
|---|---|---|
| OS target | **macOS only** for v1. Windows and Linux are not in v1 scope. | `0002-v1-scope-and-identity.md` |
| Identity provider | **Auth0**. All sign-in flows go through Auth0 in v1. | `0002-v1-scope-and-identity.md` |
| Account tier (entry) | **Free live account** is the v1 entry point (Ollama cloud as the base starter). | `0002-v1-scope-and-identity.md`, `0006-v1-pricing-and-tiers.md` |
| Paid tier | **Go subscription** available in v1, unlocking premium model providers. | `0006-v1-pricing-and-tiers.md` |
| Core stack | Tauri v2 + React + Vite + Rust, with Python sidecars. | `0001-tech-stack.md` |
| Unified workspace convention | `.aladham/` at the project root + `AGENTS.md` at the root as the unified AI settings file. **Project scope** for the project; **user scope** (`~/Library/Application Support/aladham/`) for personal state. | `0003-unified-workspace-convention.md`, `0007-brand-and-namespace.md`, `0008-project-vs-user-scope.md` |
| Model gateway | Multi-provider, with these first-class in v1: **Anthropic, OpenAI, Kimi, DeepSeek, MiniMax, Ollama cloud**. | `0004-multi-provider-model-gateway.md` |
| Coding agent backends | Switchable: **Claude Code, OpenCode, Codex** (and others over time). | `0005-switchable-coding-agents.md` |
| GitHub integration | In v1. Identity, models, branch / PR management. | This doc + open-questions for specifics. |

## Where this doc is honest about uncertainty

The new direction is real and stated. The **specifics** of v1 are not yet fixed in the docs. Items currently TBD (must be confirmed before implementation work references them):

- The exact namespace name for Al Adham's unified workspace convention. ✅ **Decided:** `.aladham/`. See `0007-brand-and-namespace.md`.
- What the Go subscription unlocks beyond the Ollama cloud free starter (specific providers, rate limits, model access tier).
- Whether the coding-agent switcher means *bring-your-own CLI* (user installs Claude Code / OpenCode / Codex separately) or *Al Adham installs them* on demand.
- Whether "GitHub for models" means **GitHub Models** (the hosted inference product) or just storing model API keys in GitHub, or both.
- Click-to-install skills/MCPs: from a **unified registry** curated by Al Adham, or aggregated from each provider's own registry, or both.
- The IDE shell design itself (separate design phase).
- Editor core choice (fork an OSS editor, Tauri shell around an editor core, or from scratch).
- Git integration depth in v1 (read-only vs. full PR workflow).

These are tracked in `docs/08-known-unknowns/open-questions.md`.

> The AI IDE shell is in active design. Its concrete layout, regions, and interactions will be detailed in a separate design-phase document. The v1 docs above describe the *job* the IDE must do and the *capabilities* it must have, not the visual design.

## How to read the rest of `00-product/`

- `overview.md` — one-page summary, suitable for new contributors.
- `supported-surfaces.md` — concrete list of surfaces, OS targets, distribution.
- `feature-inventory.md` — capability groups and what each contains.
- `user-flows.md` — the journeys the product must support, IDE-first.
- `*-legacy.md` — historical framing from the previous direction. Read for context, not for current truth.

