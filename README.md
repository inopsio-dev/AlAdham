<div align="center">

<img src="docs/assets/mark-dark.svg" alt="aladham" width="96" />

# Al Adham

### The unifying shell for fragmented AI tooling.

**One workspace. Every model. Every coding agent. One install surface for skills, MCPs, and plugins.**

<br />

[![Status: Design Phase](https://img.shields.io/badge/status-design--phase-0b0b0b?style=for-the-badge)](#project-status)
[![Platform: macOS](https://img.shields.io/badge/platform-macOS%20v1-0b0b0b?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/inopsio-dev/AlAdham)
[![Stack: Tauri v2](https://img.shields.io/badge/stack-Tauri%20v2%20%2B%20Rust%20%2B%20React-0b0b0b?style=for-the-badge&logo=tauri&logoColor=white)](#architecture)
[![License: MIT](https://img.shields.io/badge/license-MIT-0b0b0b?style=for-the-badge)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/inopsio-dev/AlAdham?style=for-the-badge&logo=github&color=0b0b0b)](https://github.com/inopsio-dev/AlAdham/stargazers)
[![GitHub issues](https://img.shields.io/github/issues/inopsio-dev/AlAdham?style=for-the-badge&logo=github&color=0b0b0b)](https://github.com/inopsio-dev/AlAdham/issues)

<br />

[**Quick start**](#quick-start) &nbsp;&nbsp;·&nbsp;&nbsp; [**Read the docs**](docs/00-product/what-is-al-adham.md) &nbsp;&nbsp;·&nbsp;&nbsp; [**Roadmap**](#roadmap) &nbsp;&nbsp;·&nbsp;&nbsp; [**Contribute**](#contributing)

</div>

---

## The problem

Every AI tool ships its own folder, its own config format, its own settings UI, and its own conventions.

```
projectx/
├── .opencode/        ← one AI tool's home
├── .agents/          ← another one's
├── .claudecode/      ← another one's
├── .cursor/          ← another one's
├── .vscode/          ← an editor, not an AI tool, but here anyway
└── .idea/            ← and an IDE that doesn't know any of the above
```

Six conventions. Six install surfaces. Six memories that don't talk to each other. One model, locked to one vendor, with no way to switch. One coding agent, locked to one CLI. The fragmentation is the product — until it isn't.

**Al Adham replaces all of that with one branded workspace, one install surface, and switchable everything.**

---

## What Al Adham is

- **An AI IDE first** — workspace, editor, sessions, agent runs, terminal, file tree, context panel, in one native macOS shell.
- **A desktop assistant** that is switchable between models and switchable between coding agents.
- **An autonomous AI software factory** that can run multi-step workflows and produce software artifacts.
- **A universal context system** anchored on `AGENTS.md` at the project root — the same file is the agent's instruction set and the project's AI settings.
- **A portable memory** that survives across sessions, projects, and models.
- **A plugin host** for skills, MCPs, and Python sidecars.
- **A future software delivery surface** for shipping the artifacts it produces.

## What it isn't

- Not a clone of Claude Desktop, Cursor, or any other tool. Al Adham is its own product with its own namespace (`aladham`).
- Not a thin web wrapper. It's a native desktop shell — Tauri v2 with Rust in the core, React/Vite in the front end.
- Not vendor-locked. Models, coding agents, registries, and identity are all pluggable.

---

## See it in action

> The IDE shell is currently in active design. Real screenshots land when the design phase is signed off. In the meantime, this is what the product is built to be.

```
┌──────────────────────────────────────────────────────────────────────────┐
│ ●●●  aladham — projectx                          ⌘K  ⌘⇧P  ⌘J  ◐  ⊙    │
├──┬───────────────────────────────────────────────────────┬───────────────┤
│  │                                                       │  CONTEXT      │
│ ◇│  ┌─ Home ──────────────┐  ┌─ Editor ─────────────┐    │               │
│  │  │ Recent projects     │  │ main.tsx             │    │  Files (12)   │
│  │  │                     │  │                      │    │  Skills (4)   │
│  │  │ projectx   ·  2m    │  │ import { ... }       │    │  MCPs (2)     │
│  │  │ platform    · 12m   │  │                      │    │  Agents (1)   │
│  │  │ web         ·  1h   │  │ export function      │    │               │
│  │  │                     │  │   App() { ... }      │    │  Memory       │
│  │  │ + Open workspace    │  │                      │    │  projectx·3   │
│  │  │                     │  └──────────────────────┘    │               │
│  │  └─────────────────────┘                              │  Runs         │
│  │                                                       │  ✓ Build · 2s │
│  │  ┌─ Sessions ─────────────────────────────────────┐   │  ● Run · 4s   │
│  │  │  Anthropic / claude-sonnet  · 12 turns         │   │               │
│  │  │  OpenAI    / gpt-5          · 4 turns          │   │  Model        │
│  │  │  MiniMax   / m3            · active            │   │  MiniMax m3   │
│  │  └────────────────────────────────────────────────┘   │               │
├──┴───────────────────────────────────────────────────────┴───────────────┤
│ ◐  main  ·  ✓ 0  ✗ 0  ·  Anthropic  ·  Claude Code  ·  ⌘⇧K command      │
└──────────────────────────────────────────────────────────────────────────┘
```

One window. Every surface. Model and agent shown in the status bar. No folder you don't recognize.

---

## Features

### One workspace convention

Every project that uses Al Adham ships with a single directory: `.aladham/`. No more `.opencode/`, `.agents/`, `.claudecode/`, `.cursor/`, `.vscode/`, `.idea/`. Skills, MCPs, plugins, prompts, hooks, agents, and project state all live there.

```
projectx/
├── AGENTS.md
└── .aladham/
    ├── skills/     # installed skills (project-wide)
    ├── mcps/       # MCP server manifests + configs
    ├── plugins/    # installed plugins
    ├── prompts/    # shared prompt library
    ├── hooks/      # event hooks
    ├── agents/     # project-scoped agent definitions
    └── local/      # gitignored — indexes, caches, scratch state
```

### Multi-provider model gateway

Switch the model without switching the app. v1 ships with six first-class providers:

| Provider | First-class | Notes |
|---|---|---|
| Anthropic | ✓ | Claude Sonnet, Opus, Haiku |
| OpenAI | ✓ | GPT-5, GPT-5 mini, o-series |
| Kimi | ✓ | Moonshot |
| DeepSeek | ✓ | DeepSeek Chat, Reasoner |
| MiniMax | ✓ | MiniMax M3 (and newer) |
| Ollama cloud | ✓ | Free tier included |

### Switchable coding agents

Pick your agent per session, per task, or per project. v1 ships with three:

- **Claude Code** — Anthropic's coding agent
- **OpenCode** — open-source CLI
- **Codex** — OpenAI's coding agent

The same `.aladham/` convention works for all of them. No per-agent scaffolding.

### One install surface

Skills, MCPs, and plugins install through the same UI and live in the same namespace. No three different install flows.

### Portable memory

Memory belongs to the workspace, not to one model or one conversation. Switch models mid-session; pick up where you left off. User-scoped by default; per-workspace memory is opt-in and lives in `.aladham/local/`.

### GitHub as the canonical substrate

Repos, PRs, issues, and Codespaces are first-class integration points — not afterthoughts. Al Adham reads the project, the CI, and the open issues, and operates on them through the same shell.

---

## Quick start

> **Heads up:** v1 is in active design. The commands below are correct for the foundation; the app is not yet feature-complete.

```bash
# 1. Clone
git clone https://github.com/inopsio-dev/AlAdham.git
cd AlAdham

# 2. Install JS dependencies
npm install

# 3. Install Rust dependencies (Tauri requires the Rust toolchain)
#    See https://tauri.app/start/prerequisites/

# 4. Run the dev shell
npm run tauri dev
```

The first time you open a project, Al Adham will:

1. Detect any `.aladham/` and load project-scoped skills, MCPs, plugins, and `AGENTS.md`.
2. Offer to install any **user-scope** dependencies the project references by name (e.g., a user-scope MCP).
3. Show you the workspace — Home, Editor, Sessions — and the model + agent defaults from your user settings.

---

## Architecture

| Layer | Choice | Source |
|---|---|---|
| Shell | **Tauri v2** (Rust core, system webview) | `docs/07-decisions/0001-tech-stack.md` |
| Front end | **React 19 + Vite** | `0001` |
| Sidecars | **Python** for tooling and special plugins | `0001` |
| Identity | **Auth0** (OAuth + email/password + social) | `0002` |
| v1 platform | **macOS only** | `0002` |
| Storage scopes | **Project** (`.aladham/`) + **User** (`~/Library/Application Support/aladham/`) | `0008` |
| Precedence | **Project wins** on name conflicts | `0008` |
| Secrets | **User level only.** Project references by name. | `0008` |

The full architecture is documented in `docs/01-architecture/`. Locked-in decisions are versioned in `docs/07-decisions/`. Open questions live in `docs/08-known-unknowns/open-questions.md`.

### Project layout

```
al-adham/
├── AGENTS.md                       # the project's AI settings (and this file's twin)
├── docs/                           # the documentation index
│   ├── 00-product/                 # positioning, surfaces, features, flows
│   ├── 01-architecture/            # architecture references
│   ├── 02-engines/                 # agent / skill / plugin engines
│   ├── 03-platform/                # platform-level concerns
│   ├── 04-features/                # feature specs (settings, etc.)
│   ├── 05-ipc/                     # IPC contract
│   ├── 06-operations/              # ops, telemetry, releases
│   ├── 07-decisions/               # ADRs (locked-in decisions)
│   ├── 08-known-unknowns/          # TBDs
│   └── ai/                         # AI-side guides
├── src/                            # the React front end
│   └── shell/                      # IDE shell: layout, components, workspaces, hooks
└── src-tauri/                      # the Tauri (Rust) core
    ├── src/                        # Rust entry points
    ├── capabilities/               # Tauri capability manifests
    ├── icons/                      # app icons
    └── Cargo.toml
```

---

## Project status

**v1 is in active design.** The shell scaffold exists; the visual design and information architecture are being refined. **No new features** and **no mock-data removal** until the design is signed off.

What works today:

- The Tauri v2 + React shell boots, with `AppFrame`, `TitleBar`, `StatusBar`, `ActivityRail`, `PrimarySidebar`, `RightContextPanel`, `BottomPanel`, and three workspaces (`Home`, `Editor`, `Sessions`).
- The workspace convention is locked: `.aladham/` at the project root, with project + user scopes and the project-wins precedence rule.
- The 8 locked-in ADRs (stack, v1 scope, workspace, providers, agents, pricing, brand, scopes) are versioned in `docs/07-decisions/`.
- The documentation index is complete (`docs/README.md`).

What does not work yet (intentionally):

- No real providers wired in (Anthropic, OpenAI, Kimi, DeepSeek, MiniMax, Ollama).
- No real coding agents wired in (Claude Code, OpenCode, Codex).
- No identity (Auth0).
- No persistence beyond the shell.
- The 3 mock-data seams in `HomeWorkspace`, `EditorWorkspace`, and `TitleBar` are labeled and will be removed when the design is signed off.

---

## Roadmap

| | |
|---|---|
| **Now** | Design phase — IDE shell visual design, layout, information architecture |
| **Next** | Implement features against the signed-off design; remove mock data |
| **v1** | macOS public release with all 6 providers, 3 coding agents, free + Go tiers, Auth0 identity |
| **Later** | Windows / Linux, additional providers and agents, software delivery surface |

This is a working roadmap, not a promise. Dates move when the design lands.

---

## Contributing

Al Adham is being built openly. The fastest way to help right now is to read the docs and weigh in on the open questions.

1. **Read [`docs/00-product/what-is-al-adham.md`](docs/00-product/what-is-al-adham.md)** — that's the one-pager.
2. **Skim [`docs/07-decisions/`](docs/07-decisions/)** — those are the locked-in decisions. Don't re-debate them.
3. **Look at [`docs/08-known-unknowns/open-questions.md`](docs/08-known-unknowns/open-questions.md)** — the TBDs are the actual open work.
4. **Open an issue** with a proposal, not a patch. The design is being shaped and we'd rather converge first.
5. **Read [`AGENTS.md`](AGENTS.md)** — that's the instruction set for AI agents working in this repo, and the project's own AI settings.

When feature work opens up, the contribution guide will land in `docs/CONTRIBUTING.md`.

---

## License

[MIT](LICENSE) © 2026 inopsio.

---

## Links

- **Repo:** [github.com/inopsio-dev/AlAdham](https://github.com/inopsio-dev/AlAdham)
- **Docs index:** [`docs/README.md`](docs/README.md)
- **Locked-in decisions:** [`docs/07-decisions/`](docs/07-decisions/)
- **Open questions:** [`docs/08-known-unknowns/open-questions.md`](docs/08-known-unknowns/open-questions.md)
- **AI agent settings:** [`AGENTS.md`](AGENTS.md)
- **Issues:** [github.com/inopsio-dev/AlAdham/issues](https://github.com/inopsio-dev/AlAdham/issues)

<br />

<div align="center">

**aladham** · the black horse with blue eyes · made with intent

</div>
