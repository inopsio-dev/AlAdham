# 07 — Decisions

Architecture Decision Records (ADRs).

| File | Decision |
|---|---|
| `0001-tech-stack.md` | Tech stack: Tauri v2 + FastAPI + Rust + Vite/React/TypeScript. |
| `0002-v1-scope-and-identity.md` | v1 ships **macOS only**; identity is **Auth0**; v1 account tier is a **free live account**. Partially supersedes the distribution scope in `0001`. |
| `0003-unified-workspace-convention.md` | One branded folder/file namespace; `AGENTS.md` at the project root as the unified AI settings file. The unifying-shell foundation. |
| `0004-multi-provider-model-gateway.md` | Multi-provider gateway with Anthropic, OpenAI, Kimi, DeepSeek, MiniMax, Ollama cloud as first-class v1 providers. Provider-agnostic internal contract. |
| `0005-switchable-coding-agents.md` | Switchable coding agent backends: **Claude Code, OpenCode, Codex** in v1. Al Adham owns the shell; the backend supplies the "hands." |
| `0006-v1-pricing-and-tiers.md` | Two tiers in v1: **free live account** (Ollama cloud as the base starter) and **Go subscription** (premium model providers). Builds on `0002` and `0004`. |
| `0007-brand-and-namespace.md` | Brand and namespace decisions: wordmark `aladham`, display "Al Adham", workspace folder `.aladham/`, CLI/package `aladham`, config `aladham.*`, env `ALADHAM_*`. The single source of truth for how the brand is named across surfaces. |
| `0008-project-vs-user-scope.md` | Two scopes with a clear precedence rule: **project scope** at `projectx/.aladham/` (version-controlled) and **user scope** at `~/Library/Application Support/aladham/` (not). Project wins on name conflicts; secrets live only at user level. |

## ADR template

When creating a new ADR, use this structure:

```md
# NNNN — short title

- Status: proposed | accepted | superseded by NNNN
- Date: YYYY-MM-DD
- Deciders: <who>
- Context: <what forces are at play>
- Decision: <what we chose>
- Consequences: <what becomes easier, what becomes harder>
- Alternatives considered: <what we rejected and why>
```

## Rules

- **Immutable once accepted.** To change a decision, write a new ADR that supersedes it.
- **One decision per ADR.** If you need to capture two related choices, link them.
- **Concrete consequences.** Avoid "this might be good" — name the trade-off.
