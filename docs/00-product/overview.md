# Al Adham — Product Overview

> One-page summary of the new direction. For the deeper "what is it" doc, see `what-is-al-adham.md`. Legacy framing: `*-legacy.md`.

## What it is

Al Adham is a **desktop AI software platform** and the **unifying shell for fragmented AI tooling**.

The first surface is an **AI IDE** — built in the spirit of VS Code or Cursor, AI-native from the start. Its primary job is to let a user **follow code and changes** as the system, the agent, or other contributors modify a project: see the diff, understand the intent, review the result, act on it.

The same installed app also plays the **desktop assistant** role — chat, cowork, agentic task execution — the space Claude Desktop and OpenCode Desktop currently occupy. This is not a separate product; it lives inside the same shell.

What makes Al Adham different is the **unification** layer: one workspace convention, one extension namespace, one place to install and switch **models**, **coding agents**, **skills**, **plugins**, and **MCPs** — none of which locks the user into a single provider.

## Stack at a glance

| Layer | Choice | Notes |
|---|---|---|
| Shell | Tauri v2 | Desktop-first. **macOS only for v1**; Windows / Linux not in v1. |
| UI | React + Vite + TypeScript | Inside the Tauri webview. |
| Host | Rust | Native side, IPC, permissions, plugins. |
| Tooling sidecars | Python (optional) | For plugins that need a scripting runtime. |
| Identity | Auth0 | All sign-in flows go through Auth0 in v1. See `0002-v1-scope-and-identity.md`. |
| Account tier — free | Free live account (Ollama cloud as the base starter) | See `0006-v1-pricing-and-tiers.md`. |
| Account tier — paid | **Go subscription** (premium model providers) | See `0006-v1-pricing-and-tiers.md`. |
| Workspace convention | `.aladham/` at project root + `AGENTS.md` at root | See `0003-unified-workspace-convention.md` and `0007-brand-and-namespace.md`. |
| Model gateway | Multi-provider (Anthropic, OpenAI, Kimi, DeepSeek, MiniMax, Ollama) | See `0004-multi-provider-model-gateway.md`. |
| Coding agent backend | Switchable (Claude Code, OpenCode, Codex, …) | See `0005-switchable-coding-agents.md`. |
| GitHub integration | Sign in, models source, branch / PR management | In v1. Specifics in open-questions. |
| Context | `AGENTS.md` + `docs/` | Universal project context. |
| Memory | Workspace-owned, portable | See `docs/ai/memory.md`. |
| Agent orchestration | Python sidecar (per `0001-tech-stack.md`) | LLM client + planning loop TBD. See `docs/08-known-unknowns/open-questions.md`. |

Full tech spec: `docs/01-architecture/tech-spec.md`. Decisions: `docs/07-decisions/`.

## What is in v1 vs later

| Capability | v1 target | Later |
|---|---|---|
| Installed desktop app (macOS only) | Yes | Windows, Linux |
| AI IDE with project view, file tree, diff review | Yes | Richer refactor / debug tools |
| Auth0 sign-in | Yes | Additional IdP options |
| **Unified workspace convention** (one folder, `AGENTS.md`) | Yes | Migration tooling from other conventions |
| **Multi-provider model gateway** (Anthropic, OpenAI, Kimi, DeepSeek, MiniMax, Ollama) | Yes | Additional providers |
| **Switchable coding agents** (Claude Code, OpenCode, Codex) | Yes | More backends |
| **Click-to-install skills, plugins, MCPs** from settings | Yes | Curated marketplace |
| **GitHub integration** (identity, models, branches) | Yes | Deeper PR workflow |
| **Go subscription** for premium model access | Yes | Team / enterprise tiers |
| Free live account (Ollama cloud as base starter) | Yes | — |
| Agent-driven edits with review and approval | Yes | Long-running autonomous jobs |
| Chat / assistant surface | Yes | Voice, multimodal |
| Hosted / remote execution | TBD | Offload heavy runs |
| Visual / design surface | Later | v2+ |
| Marketplace / community plugins | Later | After trust model stabilizes |

## Non-goals (so we don't accidentally build them)

- **Not a web app.** The desktop shell is the product; the web is not a primary surface.
- **Not a chat app with a hidden IDE.** The IDE is the *first* surface.
- **Not model-locked.** Model selection and provider routing are first-class settings, and the user can switch at any time.
- **Not coding-agent-locked.** The coding agent backend (Claude Code, OpenCode, Codex, …) is a user choice, not a commitment.
- **Not a single-vendor integration story.** MCP is the extension substrate; we are not building a proprietary plugin format.
- **Not silent autonomy.** Every autonomous action is reviewable and overridable.

## How to use this folder

- New to the project? Read this file, then `what-is-al-adham.md`.
- Implementing a feature? Jump to `feature-inventory.md`, then the matching file under `docs/04-features/`.
- Designing a flow? Start in `user-flows.md`.
- Need OS / distribution specifics? `supported-surfaces.md`.
- Wondering why we changed direction? Read the `*-legacy.md` files; they show the previous framing and are kept for traceability.

## Open questions

See `docs/08-known-unknowns/open-questions.md` for the live list. The blockers most likely to affect the v1 plan are flagged there.
