# Adham Desktop Clone — Monorepo Structure

**Document type:** Monorepo Architecture & Setup Guide
**Status:** Phase 0 — Foundation
**Stack:** Tauri v2 · Rust · FastAPI · Vite · React · TypeScript · pnpm · Turborepo

---

## Executive Summary

This document defines the complete monorepo structure for the Adham Desktop clone project. The repository uses **pnpm workspaces** for dependency management and **Turborepo** for incremental build orchestration. The structure reflects the multi-process architecture defined in `tech-stack-decision.md`: a Tauri v2 desktop shell, a Vite + React TypeScript UI, a FastAPI Python orchestration sidecar, Rust native worker crates, and a set of shared packages for types, config, and IPC contracts.

The layout is organized around the four team streams defined in `16-build-phases.md`: Desktop & UI, Runtime & Tools, Output Systems, and Identity/Policy/Governance.

---

## 1. Repository Root Structure

```
adham.sbs/                          ← repo root
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                       ← Main CI pipeline
│   │   ├── release.yml                  ← Release + changelog automation
│   │   ├── security.yml                 ← Dependency audit + SAST
│   │   └── tauri-build.yml              ← Desktop binary build (macOS + Windows)
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── CODEOWNERS
├── apps/
│   ├── desktop/                         ← Tauri v2 app (shell + UI)
│   └── docs/                            ← Internal dev documentation site
├── services/
│   ├── orchestrator/                    ← FastAPI Python sidecar
│   ├── model-gateway/                   ← FastAPI model API wrapper
│   └── mcp-runtime/                     ← MCP protocol handler (Python)
├── crates/
│   ├── tauri-core/                      ← Main Tauri Rust crate (lib)
│   ├── file-service/                    ← File I/O, workspace roots, atomic writes
│   ├── process-supervisor/              ← MCP process spawn + health checks
│   ├── keychain/                        ← OS keychain abstraction
│   ├── permission-engine/               ← Trust tier enforcement
│   └── crypto/                          ← Hashing, signing, manifest verification
├── packages/
│   ├── ipc-types/                       ← Shared Tauri IPC type definitions (TS)
│   ├── shared-types/                    ← Domain types shared between TS and Python
│   ├── ui-components/                   ← Shared React component library
│   ├── tsconfig/                        ← Shared TypeScript configs
│   ├── eslint-config/                   ← Shared ESLint presets
│   └── python-schemas/                  ← Pydantic models shared across services
├── tools/
│   ├── scripts/                         ← Dev tooling scripts (bootstrap, clean, etc.)
│   ├── mcp-test-server/                 ← Local MCP server for Phase 0 verification
│   └── sidecar-builder/                 ← PyInstaller build scripts for FastAPI sidecar
├── .cargo/
│   └── config.toml                      ← Workspace-level Cargo config
├── Cargo.toml                           ← Rust workspace root
├── turbo.json                           ← Turborepo pipeline config
├── pnpm-workspace.yaml                  ← pnpm workspace definition
├── package.json                         ← Root package.json
├── .npmrc                               ← pnpm behavior config
├── .env.example                         ← Environment variable template
├── .gitignore
├── .prettierrc
├── .prettierignore
├── biome.json                           ← Biome linter/formatter (TS/JS)
└── README.md
```

---

## 2. Turborepo Pipeline (`turbo.json`)

```json
{
  "$schema": "https://turbo.build/schema.json",
  "ui": "tui",
  "globalEnv": [
    "NODE_ENV",
    "TAURI_SIGNING_PRIVATE_KEY",
    "ANTHROPIC_API_KEY"
  ],
  "globalDependencies": [
    ".env",
    ".env.local",
    "Cargo.toml",
    "Cargo.lock"
  ],
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "inputs": [
        "src/**",
        "package.json",
        "tsconfig.json",
        "vite.config.ts"
      ],
      "outputs": ["dist/**", ".vite/**"]
    },
    "build:tauri": {
      "dependsOn": ["build", "^build"],
      "inputs": [
        "src-tauri/**",
        "src/**",
        "dist/**"
      ],
      "outputs": ["src-tauri/target/release/bundle/**"],
      "cache": false
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "dev:sidecar": {
      "cache": false,
      "persistent": true
    },
    "test": {
      "dependsOn": ["^build"],
      "inputs": [
        "src/**",
        "tests/**",
        "vitest.config.ts",
        "jest.config.ts"
      ],
      "outputs": ["coverage/**"]
    },
    "test:e2e": {
      "dependsOn": ["build"],
      "cache": false,
      "outputs": ["playwright-report/**"]
    },
    "lint": {
      "inputs": [
        "src/**",
        "biome.json",
        ".eslintrc.*"
      ],
      "outputs": []
    },
    "type-check": {
      "dependsOn": ["^build"],
      "inputs": ["src/**", "tsconfig.json"],
      "outputs": []
    },
    "clean": {
      "cache": false
    },
    "sidecar:build": {
      "dependsOn": ["^build"],
      "inputs": [
        "services/**/*.py",
        "pyproject.toml",
        "requirements.lock"
      ],
      "outputs": ["apps/desktop/src-tauri/binaries/**"],
      "cache": true
    }
  }
}
```

---

## 3. pnpm Workspace Configuration

```yaml
# pnpm-workspace.yaml
packages:
  - "apps/*"
  - "packages/*"
  - "tools/*"
  # NOTE: services/ and crates/ are NOT in pnpm workspace
  # Python services use their own uv/pip tooling
  # Rust crates use Cargo workspace (Cargo.toml at root)
```

```ini
# .npmrc
shamefully-hoist=false
strict-peer-dependencies=false
auto-install-peers=true
resolution-mode=highest
store-dir=~/.pnpm-store
prefer-frozen-lockfile=true
public-hoist-pattern[]=*@tauri-apps/*
public-hoist-pattern[]=*eslint*
public-hoist-pattern[]=*prettier*
```

```json
// package.json (root)
{
  "name": "adham-desktop",
  "private": true,
  "scripts": {
    "dev": "turbo run dev --filter=apps/desktop",
    "dev:all": "turbo run dev dev:sidecar --parallel",
    "build": "turbo run build",
    "build:tauri": "turbo run build:tauri",
    "test": "turbo run test",
    "test:e2e": "turbo run test:e2e",
    "lint": "turbo run lint",
    "type-check": "turbo run type-check",
    "clean": "turbo run clean && rimraf node_modules",
    "format": "biome format --write .",
    "check": "biome check --write .",
    "sidecar:build": "turbo run sidecar:build",
    "sidecar:dev": "turbo run dev:sidecar --filter=services/*",
    "audit": "pnpm audit && cargo audit",
    "bootstrap": "pnpm install && cargo build",
    "prepare": "husky"
  },
  "devDependencies": {
    "@biomejs/biome": "^1.9.0",
    "husky": "^9.0.0",
    "lint-staged": "^15.0.0",
    "rimraf": "^6.0.0",
    "turbo": "^2.3.0",
    "typescript": "^5.7.0"
  },
  "packageManager": "pnpm@9.15.0",
  "engines": {
    "node": ">=20.0.0",
    "pnpm": ">=9.0.0"
  },
  "lint-staged": {
    "*.{ts,tsx,js,jsx,json}": ["biome check --write"],
    "*.py": ["ruff check --fix", "ruff format"],
    "*.rs": ["rustfmt"]
  }
}
```

---

## 4. `apps/desktop/` — Tauri v2 Application

```
apps/desktop/
├── src/                                 ← Vite + React UI source
│   ├── main.tsx                         ← React entry point
│   ├── App.tsx                          ← Root component + router
│   ├── router.tsx                       ← TanStack Router route tree
│   ├── surfaces/
│   │   ├── chat/
│   │   │   ├── ChatSurface.tsx
│   │   │   ├── ConversationList.tsx
│   │   │   ├── MessageThread.tsx
│   │   │   ├── MessageComposer.tsx
│   │   │   └── index.ts
│   │   ├── cowork/
│   │   │   ├── CoworkSurface.tsx
│   │   │   ├── TaskBrief.tsx
│   │   │   ├── TaskTimeline.tsx
│   │   │   ├── ApprovalGate.tsx
│   │   │   ├── DeliverablePanel.tsx
│   │   │   └── index.ts
│   │   ├── code/
│   │   │   ├── CodeSurface.tsx
│   │   │   ├── SessionPane.tsx
│   │   │   ├── EditorPanel.tsx
│   │   │   ├── TerminalPanel.tsx
│   │   │   ├── DiffReviewer.tsx
│   │   │   ├── PreviewPane.tsx
│   │   │   └── index.ts
│   │   └── design/
│   │       ├── DesignSurface.tsx
│   │       ├── CanvasPanel.tsx
│   │       ├── ChatPanel.tsx
│   │       ├── SliderControls.tsx
│   │       └── index.ts
│   ├── shell/
│   │   ├── AppShell.tsx                 ← Root shell layout
│   │   ├── Sidebar.tsx                  ← Surface navigation
│   │   ├── TitleBar.tsx                 ← Custom title bar (macOS/Windows)
│   │   ├── StatusBar.tsx                ← Connection/task status
│   │   ├── CommandPalette.tsx           ← Cmd+K command palette
│   │   └── UpdateBanner.tsx             ← Auto-update notification
│   ├── settings/
│   │   ├── SettingsShell.tsx
│   │   ├── AccountView.tsx
│   │   ├── ExtensionsView.tsx
│   │   ├── PermissionsView.tsx
│   │   ├── McpConfigEditor.tsx
│   │   ├── AppearanceView.tsx
│   │   └── index.ts
│   ├── components/
│   │   ├── artifacts/
│   │   │   ├── ArtifactPane.tsx
│   │   │   ├── ArtifactRevisionHistory.tsx
│   │   │   └── ArtifactExportMenu.tsx
│   │   ├── permissions/
│   │   │   ├── PermissionPrompt.tsx
│   │   │   ├── WorkspaceRootPicker.tsx
│   │   │   └── TrustBadge.tsx
│   │   ├── extensions/
│   │   │   ├── ExtensionCard.tsx
│   │   │   ├── ExtensionInstallWizard.tsx
│   │   │   └── ExtensionHealthBadge.tsx
│   │   └── shared/
│   │       ├── ErrorBoundary.tsx
│   │       ├── SkeletonLoader.tsx
│   │       ├── EmptyState.tsx
│   │       └── StreamingText.tsx
│   ├── hooks/
│   │   ├── useTauriCommand.ts           ← Type-safe Tauri command wrapper
│   │   ├── useTaskStream.ts             ← SSE task event subscription
│   │   ├── useWorkspace.ts              ← Workspace state
│   │   ├── usePermissions.ts            ← Permission state + request
│   │   ├── useExtensions.ts             ← Extension registry state
│   │   └── useSidecareHealth.ts         ← FastAPI sidecar health check
│   ├── stores/
│   │   ├── session.store.ts             ← Auth + identity (Zustand)
│   │   ├── workspace.store.ts           ← Active workspace + roots
│   │   ├── tasks.store.ts               ← TaskRun state map
│   │   ├── extensions.store.ts          ← Extension registry
│   │   └── ui.store.ts                  ← UI state (sidebar, panels)
│   ├── lib/
│   │   ├── ipc.ts                       ← Tauri command invocation helpers
│   │   ├── sidecar.ts                   ← FastAPI HTTP client + SSE
│   │   ├── events.ts                    ← Tauri event listeners
│   │   └── errors.ts                    ← Error type hierarchy
│   └── styles/
│       ├── tokens.css                   ← Design tokens (CSS vars)
│       ├── base.css                     ← Reset + base styles
│       └── surfaces.css                 ← Surface-specific overrides
├── src-tauri/
│   ├── src/
│   │   ├── main.rs                      ← Tauri app entry point
│   │   ├── lib.rs                       ← App builder, plugin registration
│   │   ├── commands/
│   │   │   ├── mod.rs
│   │   │   ├── workspace.rs             ← Workspace root selection commands
│   │   │   ├── permissions.rs           ← Permission grant/revoke commands
│   │   │   ├── extensions.rs            ← Extension install/lifecycle commands
│   │   │   ├── keychain.rs              ← Secret get/set commands
│   │   │   ├── sidecar.rs               ← Sidecar spawn/health commands
│   │   │   └── config.rs                ← Config read/write commands
│   │   ├── state/
│   │   │   ├── mod.rs
│   │   │   ├── app_state.rs             ← Global app state (Arc<Mutex<>>)
│   │   │   ├── sidecar_state.rs         ← Sidecar process handle + port
│   │   │   └── permission_state.rs      ← Runtime permission grants
│   │   ├── events/
│   │   │   ├── mod.rs
│   │   │   └── system_events.rs         ← Emit events to UI (update, sidecar)
│   │   └── platform/
│   │       ├── mod.rs
│   │       ├── macos.rs                 ← macOS-specific: TCC, menu extras
│   │       └── windows.rs               ← Windows-specific: UAC, tray
│   ├── capabilities/
│   │   ├── main-window.json             ← UI window capabilities
│   │   ├── preview-window.json          ← Preview pane (restricted)
│   │   └── dev-tools.json               ← Dev-only capabilities
│   ├── icons/                           ← App icons (all sizes)
│   ├── binaries/                        ← PyInstaller sidecar binaries (gitignored)
│   │   ├── .gitkeep
│   │   └── README.md                    ← Instructions for building sidecars
│   ├── build.rs                         ← Build script (icon gen, platform checks)
│   ├── Cargo.toml                       ← Desktop crate dependencies
│   └── tauri.conf.json                  ← Tauri configuration
├── public/
│   └── fonts/                           ← Bundled fonts (Geist, etc.)
├── tests/
│   ├── unit/                            ← Vitest unit tests
│   └── e2e/                             ← Playwright + tauri-driver E2E tests
├── index.html
├── vite.config.ts
├── tsconfig.json
├── tsconfig.node.json
└── package.json
```

### `apps/desktop/package.json`

```json
{
  "name": "@adham-desktop/app",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "build:tauri": "tauri build",
    "dev:tauri": "tauri dev",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "type-check": "tsc --noEmit",
    "lint": "biome check src/",
    "clean": "rimraf dist src-tauri/target"
  },
    "dependencies": {
      "@adham-desktop/ipc-types": "workspace:*",
      "@adham-desktop/ui-components": "workspace:*",
    "@tauri-apps/api": "^2.2.0",
    "@tauri-apps/plugin-dialog": "^2.0.0",
    "@tauri-apps/plugin-fs": "^2.0.0",
    "@tauri-apps/plugin-http": "^2.0.0",
    "@tauri-apps/plugin-keychain": "^2.0.0",
    "@tauri-apps/plugin-log": "^2.0.0",
    "@tauri-apps/plugin-notification": "^2.0.0",
    "@tauri-apps/plugin-shell": "^2.0.0",
    "@tauri-apps/plugin-store": "^2.0.0",
    "@tauri-apps/plugin-updater": "^2.0.0",
    "@tanstack/react-query": "^5.65.0",
    "@tanstack/react-router": "^1.95.0",
    "cmdk": "^1.0.0",
    "eventsource-parser": "^3.0.0",
    "lucide-react": "^0.475.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "zustand": "^5.0.0"
  },
  "devDependencies": {
    "@adham-desktop/tsconfig": "workspace:*",
    "@playwright/test": "^1.50.0",
    "@tauri-apps/cli": "^2.2.0",
    "@testing-library/react": "^16.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.0",
    "jsdom": "^26.0.0",
    "tailwindcss": "^4.0.0",
    "typescript": "^5.7.0",
    "vite": "^6.1.0",
    "vitest": "^3.0.0"
  }
}
```

### `apps/desktop/src-tauri/tauri.conf.json`

```json
{
  "$schema": "https://schema.tauri.app/config/2",
  "productName": "Adham Desktop",
  "identifier": "com.inopsio.adham-desktop",
  "version": "0.1.0",
  "build": {
    "frontendDist": "../dist",
    "devUrl": "http://localhost:1420",
    "beforeDevCommand": "pnpm dev",
    "beforeBuildCommand": "pnpm build"
  },
  "app": {
    "windows": [
      {
        "label": "main",
        "title": "Adham Desktop",
        "width": 1280,
        "height": 860,
        "minWidth": 900,
        "minHeight": 600,
        "decorations": false,
        "titleBarStyle": "Overlay",
        "hiddenTitle": true
      }
    ],
    "security": {
      "csp": "default-src 'self'; connect-src 'self' http://127.0.0.1:* https://api.anthropic.com; script-src 'self'; style-src 'self' 'unsafe-inline' https://api.fontshare.com; font-src 'self' https://api.fontshare.com; img-src 'self' data: blob:"
    }
  },
  "bundle": {
    "active": true,
    "targets": "all",
    "icon": ["icons/32x32.png", "icons/128x128.png", "icons/icon.icns", "icons/icon.ico"],
    "externalBin": [
      "binaries/orchestrator"
    ],
    "resources": [],
    "macOS": {
      "minimumSystemVersion": "13.0",
      "entitlements": "entitlements.mac.plist",
      "signingIdentity": null,
      "providerShortName": null
    },
    "windows": {
      "certificateThumbprint": null,
      "digestAlgorithm": "sha256",
      "timestampUrl": ""
    }
  },
  "plugins": {
    "updater": {
      "active": true,
      "pubkey": "",
      "endpoints": ["https://releases.adham-desktop.dev/{{target}}/{{arch}}/{{current_version}}"]
    }
  }
}
```

---

## 5. `services/` — Python Backend Services

```
services/
├── orchestrator/                        ← Main FastAPI orchestration sidecar
│   ├── src/
│   │   ├── main.py                      ← FastAPI app factory + lifespan
│   │   ├── routers/
│   │   │   ├── __init__.py
│   │   │   ├── chat.py                  ← Conversation CRUD + streaming
│   │   │   ├── tasks.py                 ← TaskRun lifecycle endpoints
│   │   │   ├── tools.py                 ← MCP tool invocation proxy
│   │   │   ├── artifacts.py             ← Artifact + GeneratedFile endpoints
│   │   │   ├── schedules.py             ← Scheduled task management
│   │   │   ├── extensions.py            ← Extension manifest validation
│   │   │   └── health.py                ← Health + readiness endpoints
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── orchestrator.py          ← Core task state machine
│   │   │   ├── model_gateway.py         ← Anthropic API client + SSE streaming
│   │   │   ├── mcp_client.py            ← MCP protocol client
│   │   │   ├── policy.py                ← Trust tier evaluation
│   │   │   ├── identity.py              ← Session + entitlement checks
│   │   │   └── scheduler.py             ← APScheduler integration
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── task_run.py              ← TaskRun SQLModel + Pydantic schema
│   │   │   ├── conversation.py          ← Conversation + Message schemas
│   │   │   ├── artifact.py              ← Artifact + GeneratedFile schemas
│   │   │   ├── extension.py             ← Extension manifest schema
│   │   │   ├── permission.py            ← PermissionGrant schema
│   │   │   └── schedule.py              ← ScheduledTask schema
│   │   ├── db/
│   │   │   ├── __init__.py
│   │   │   ├── database.py              ← SQLite engine + session factory
│   │   │   └── migrations/              ← Alembic migration versions
│   │   │       ├── env.py
│   │   │       └── versions/
│   │   ├── middleware/
│   │   │   ├── auth.py                  ← Session token validation
│   │   │   ├── logging.py               ← Structured request logging
│   │   │   └── errors.py                ← Global error handler
│   │   └── config.py                    ← Pydantic Settings (env vars)
│   ├── tests/
│   │   ├── unit/
│   │   ├── integration/
│   │   └── conftest.py
│   ├── pyproject.toml                   ← uv project + dependencies
│   ├── requirements.lock                ← uv lockfile
│   ├── alembic.ini
│   └── Dockerfile                       ← For CI testing only (not production)
│
├── model-gateway/                       ← Anthropic + future provider abstraction
│   ├── src/
│   │   ├── main.py
│   │   ├── providers/
│   │   │   ├── anthropic.py             # Adham API client
│   │   │   └── base.py                  ← Provider interface
│   │   └── streaming.py                 ← SSE normalization
│   └── pyproject.toml
│
└── mcp-runtime/                         ← MCP protocol handler
    ├── src/
    │   ├── client.py                    ← JSON-RPC client over stdio
    │   ├── registry.py                  ← Server registry + tool catalog
    │   ├── supervisor.py                ← Process lifecycle (via Tauri IPC)
    │   └── schemas.py                   ← MCP JSON-RPC schemas
    └── pyproject.toml
```

### `services/orchestrator/pyproject.toml`

```toml
[project]
name = "orchestrator"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = [
  "fastapi>=0.115.0",
  "uvicorn[standard]>=0.32.0",
  "sqlmodel>=0.0.22",
  "alembic>=1.14.0",
  "pydantic>=2.10.0",
  "pydantic-settings>=2.7.0",
  "anthropic>=0.43.0",
  "httpx>=0.28.0",
  "apscheduler>=3.11.0",
  "python-multipart>=0.0.20",
  "structlog>=25.1.0",
  "anyio>=4.8.0",
]

[project.optional-dependencies]
dev = [
  "pytest>=8.3.0",
  "pytest-asyncio>=0.25.0",
  "pytest-cov>=6.0.0",
  "httpx>=0.28.0",
  "ruff>=0.9.0",
  "mypy>=1.14.0",
]
build = [
  "pyinstaller>=6.12.0",
]

[tool.ruff]
target-version = "py312"
line-length = 100
[tool.ruff.lint]
select = ["E", "F", "I", "N", "UP", "S", "B", "A", "C4", "PT"]
ignore = ["S101"]

[tool.mypy]
strict = true
python_version = "3.12"

[tool.pytest.ini_options]
asyncio_mode = "auto"
testpaths = ["tests"]
```

---

## 6. `crates/` — Rust Workspace Crates

```
crates/
├── tauri-core/                          ← Tauri app lib (called from src-tauri)
│   ├── src/
│   │   └── lib.rs
│   └── Cargo.toml
├── file-service/
│   ├── src/
│   │   ├── lib.rs
│   │   ├── workspace.rs                 ← WorkspaceRoot CRUD
│   │   ├── operations.rs                ← Read, write, move, delete with staging
│   │   ├── watcher.rs                   ← File system watcher (notify crate)
│   │   └── audit.rs                     ← File operation audit log
│   └── Cargo.toml
├── process-supervisor/
│   ├── src/
│   │   ├── lib.rs
│   │   ├── spawn.rs                     ← Process spawn with stdio pipes
│   │   ├── health.rs                    ← Health check loop
│   │   ├── lifecycle.rs                 ← Start/stop/restart state machine
│   │   └── registry.rs                  ← Running process registry
│   └── Cargo.toml
├── keychain/
│   ├── src/
│   │   ├── lib.rs
│   │   └── platform.rs                  ← OS keychain (keyring crate)
│   └── Cargo.toml
├── permission-engine/
│   ├── src/
│   │   ├── lib.rs
│   │   ├── trust_tiers.rs               ← TrustTier enum + evaluation
│   │   ├── grants.rs                    ← PermissionGrant persistence
│   │   └── policy.rs                    ← Org-level policy enforcement
│   └── Cargo.toml
└── crypto/
    ├── src/
    │   ├── lib.rs
    │   ├── hash.rs                      ← SHA-256 manifest hashing
    │   └── sign.rs                      ← Ed25519 token verification
    └── Cargo.toml
```

### Root `Cargo.toml` (Rust Workspace)

```toml
[workspace]
resolver = "2"
members = [
  "apps/desktop/src-tauri",
  "crates/tauri-core",
  "crates/file-service",
  "crates/process-supervisor",
  "crates/keychain",
  "crates/permission-engine",
  "crates/crypto",
]

[workspace.package]
authors = ["INOPSIO"]
edition = "2021"
rust-version = "1.82"
license = "UNLICENSED"

[workspace.dependencies]
# Async runtime
tokio = { version = "1.42", features = ["full"] }
# Serialization
serde = { version = "1.0", features = ["derive"] }
serde_json = "1.0"
# Error handling
anyhow = "1.0"
thiserror = "2.0"
# Logging
tracing = "0.1"
tracing-subscriber = { version = "0.3", features = ["env-filter", "json"] }
# Crypto
sha2 = "0.10"
hmac = "0.12"
# Tauri
tauri = { version = "2.2", features = [] }
tauri-plugin-fs = "2.0"
tauri-plugin-shell = "2.0"
tauri-plugin-http = "2.0"
tauri-plugin-log = "2.0"
tauri-plugin-store = "2.0"
tauri-plugin-updater = "2.0"
tauri-plugin-dialog = "2.0"
tauri-plugin-notification = "2.0"

[profile.release]
opt-level = 3
lto = true
codegen-units = 1
strip = true
panic = "abort"

[profile.dev]
opt-level = 0
debug = true
```

---

## 7. `packages/` — Shared TypeScript Packages

```
packages/
├── ipc-types/                           ← Tauri command + event type contracts
│   ├── src/
│   │   ├── index.ts
│   │   ├── commands/
│   │   │   ├── workspace.ts             ← WorkspaceRoot, SelectRootArgs
│   │   │   ├── permissions.ts           ← PermissionGrant, GrantArgs
│   │   │   ├── extensions.ts            ← ExtensionManifest, InstallArgs
│   │   │   ├── keychain.ts              ← KeychainGetArgs, KeychainSetArgs
│   │   │   └── sidecar.ts               ← SidecareStatus, PortHandshake
│   │   └── events/
│   │       ├── task-events.ts           ← TaskEvent SSE stream types
│   │       ├── sidecar-events.ts        ← SidecareReady, SidecarCrashed
│   │       └── update-events.ts         ← UpdateAvailable, UpdateDownloaded
│   ├── package.json
│   └── tsconfig.json
│
├── shared-types/                        ← Domain types used in both TS and Python
│   ├── src/
│   │   ├── index.ts
│   │   ├── task-run.ts                  ← TaskRun, TaskStatus, PlanStep
│   │   ├── conversation.ts              ← Conversation, Message, Attachment
│   │   ├── artifact.ts                  ← Artifact, GeneratedFile, ArtifactType
│   │   ├── extension.ts                 ← ExtensionManifest, RuntimeType
│   │   ├── permission.ts                ← PermissionClass, TrustTier, Grant
│   │   └── identity.ts                  ← UserSession, PlanTier, Entitlement
│   ├── package.json
│   └── tsconfig.json
│
├── ui-components/                       ← Shared React component library
│   ├── src/
│   │   ├── index.ts
│   │   ├── primitives/
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Dialog.tsx
│   │   │   └── Tooltip.tsx
│   │   └── patterns/
│   │       ├── ApprovalDialog.tsx       ← Permission approval UI pattern
│   │       ├── StreamingMessage.tsx     ← Token streaming display
│   │       ├── TaskStatusBadge.tsx
│   │       └── TrustTierIndicator.tsx
│   ├── package.json
│   └── tsconfig.json
│
├── tsconfig/
│   ├── base.json                        ← Strict base TS config
│   ├── react.json                       ← React + DOM lib
│   ├── node.json                        ← Node.js lib (for tools/)
│   └── package.json
│
└── eslint-config/
    ├── base.js
    ├── react.js
    ├── package.json
    └── README.md
```

### `packages/tsconfig/base.json`

```json
{
  "$schema": "https://json.schemastore.org/tsconfig",
  "compilerOptions": {
    "strict": true,
    "exactOptionalPropertyTypes": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "incremental": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "target": "ES2022",
    "lib": ["ES2022"]
  },
  "exclude": ["node_modules", "dist"]
}
```

---

## 8. `tools/` — Developer Tooling

```
tools/
├── scripts/
│   ├── bootstrap.sh                     ← Full dev environment setup
│   ├── clean-all.sh                     ← Deep clean (node_modules, target, dist)
│   ├── check-prereqs.sh                 ← Verify Rust, Node, Python, pnpm versions
│   └── gen-ipc-bindings.sh              ← Generate Python types from TS IPC types
│
├── mcp-test-server/                     ← Local MCP server for Phase 0 verification
│   ├── src/
│   │   └── index.ts                     ← stdio JSON-RPC echo server
│   ├── package.json
│   └── README.md
│
└── sidecar-builder/
    ├── build.py                         ← PyInstaller orchestration script
    ├── spec/
    │   └── orchestrator.spec            ← PyInstaller spec file
    └── README.md
```

### `tools/scripts/bootstrap.sh`

```bash
#!/usr/bin/env bash
set -euo pipefail

echo "==> Checking prerequisites..."

# Node.js >= 20
node_version=$(node --version | cut -d. -f1 | tr -d v)
[[ $node_version -ge 20 ]] || { echo "ERROR: Node.js 20+ required"; exit 1; }

# pnpm >= 9
pnpm --version | grep -q "^9\." || { echo "ERROR: pnpm 9+ required"; exit 1; }

# Rust stable
rustup show active-toolchain | grep -q "stable" || { echo "ERROR: Rust stable required"; exit 1; }

# Python >= 3.12
python_version=$(python3 --version | cut -d. -f2)
[[ $python_version -ge 12 ]] || { echo "ERROR: Python 3.12+ required"; exit 1; }

# uv (Python package manager)
uv --version > /dev/null 2>&1 || { echo "ERROR: uv not found. Install: curl -LsSf https://astral.sh/uv/install.sh | sh"; exit 1; }

echo "==> Installing Node.js dependencies..."
pnpm install --frozen-lockfile

echo "==> Installing Python dependencies..."
cd services/orchestrator && uv sync && cd ../..
cd services/model-gateway && uv sync && cd ../..
cd services/mcp-runtime && uv sync && cd ../..

echo "==> Building Rust workspace..."
cargo build --workspace

echo "==> Bootstrap complete. Run 'pnpm dev:all' to start development."
```

---

## 9. CI/CD Pipeline

### `.github/workflows/ci.yml`

```yaml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true

env:
  PNPM_VERSION: "9.15.0"
  NODE_VERSION: "20"
  PYTHON_VERSION: "3.12"
  RUST_VERSION: "stable"

jobs:
  # ── Fast checks (run first, fail fast) ──────────────────────────────
  lint-and-typecheck:
    name: Lint & Type Check
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: ${{ env.PNPM_VERSION }}

      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: pnpm

      - run: pnpm install --frozen-lockfile

      - name: Biome lint + format check
        run: pnpm biome ci .

      - name: TypeScript type check
        run: pnpm turbo run type-check

      - uses: actions/setup-python@v5
        with:
          python-version: ${{ env.PYTHON_VERSION }}

      - name: Install uv
        run: curl -LsSf https://astral.sh/uv/install.sh | sh

      - name: Python lint (ruff)
        run: |
          cd services/orchestrator && uv run ruff check src/
          cd ../model-gateway && uv run ruff check src/
          cd ../mcp-runtime && uv run ruff check src/

      - name: Python type check (mypy)
        run: |
          cd services/orchestrator && uv run mypy src/

  # ── Rust checks ──────────────────────────────────────────────────────
  rust-checks:
    name: Rust Checks
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: dtolnay/rust-toolchain@stable
        with:
          components: clippy, rustfmt

      - uses: Swatinem/rust-cache@v2

      - name: Cargo fmt
        run: cargo fmt --all -- --check

      - name: Cargo clippy
        run: cargo clippy --workspace --all-targets --all-features -- -D warnings

      - name: Cargo test (crates only)
        run: cargo test --workspace --exclude claude-desktop-app

  # ── Unit tests ───────────────────────────────────────────────────────
  test-ts:
    name: TypeScript Tests
    runs-on: ubuntu-latest
    needs: [lint-and-typecheck]
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with:
          version: ${{ env.PNPM_VERSION }}
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - name: Run Vitest
        run: pnpm turbo run test
      - uses: codecov/codecov-action@v4
        with:
          files: apps/desktop/coverage/lcov.info

  test-python:
    name: Python Tests
    runs-on: ubuntu-latest
    needs: [lint-and-typecheck]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: ${{ env.PYTHON_VERSION }}
      - name: Install uv
        run: curl -LsSf https://astral.sh/uv/install.sh | sh
      - name: Run pytest
        run: |
          cd services/orchestrator
          uv sync --extra dev
          uv run pytest tests/ --cov=src --cov-report=xml
      - uses: codecov/codecov-action@v4
        with:
          files: services/orchestrator/coverage.xml

  # ── Security audit ───────────────────────────────────────────────────
  security:
    name: Security Audit
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: ${{ env.PNPM_VERSION }}
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - name: pnpm audit
        run: pnpm audit --audit-level=high

      - uses: dtolnay/rust-toolchain@stable
      - uses: Swatinem/rust-cache@v2
      - name: cargo audit
        run: |
          cargo install cargo-audit
          cargo audit

      - uses: actions/setup-python@v5
        with:
          python-version: ${{ env.PYTHON_VERSION }}
      - name: pip-audit
        run: |
          pip install pip-audit
          cd services/orchestrator && pip-audit -r requirements.lock
```

### `.github/workflows/tauri-build.yml`

```yaml
name: Tauri Build

on:
  push:
    tags:
      - "v*"
  workflow_dispatch:

jobs:
  build-tauri:
    strategy:
      fail-fast: false
      matrix:
        include:
          - platform: macos-latest
            args: "--target aarch64-apple-darwin"
            arch: aarch64
          - platform: macos-latest
            args: "--target x86_64-apple-darwin"
            arch: x86_64
          - platform: windows-latest
            args: ""
            arch: x86_64

    runs-on: ${{ matrix.platform }}
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: "9.15.0"

      - uses: actions/setup-node@v4
        with:
          node-version: "20"
          cache: pnpm

      - uses: dtolnay/rust-toolchain@stable
        with:
          targets: ${{ matrix.platform == 'macos-latest' && 'aarch64-apple-darwin,x86_64-apple-darwin' || '' }}

      - uses: Swatinem/rust-cache@v2

      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"

      - name: Install uv and build sidecar
        run: |
          curl -LsSf https://astral.sh/uv/install.sh | sh
          cd services/orchestrator
          uv sync --extra build
          uv run pyinstaller spec/orchestrator.spec

      - name: Copy sidecar binary to Tauri binaries
        shell: bash
        run: |
          mkdir -p apps/desktop/src-tauri/binaries
          if [ "${{ matrix.platform }}" == "macos-latest" ]; then
            cp services/orchestrator/dist/orchestrator \
              apps/desktop/src-tauri/binaries/orchestrator-${{ matrix.arch }}-apple-darwin
          else
            cp services/orchestrator/dist/orchestrator.exe \
              apps/desktop/src-tauri/binaries/orchestrator-x86_64-pc-windows-msvc.exe
          fi

      - run: pnpm install --frozen-lockfile

      - uses: tauri-apps/tauri-action@v0
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          TAURI_SIGNING_PRIVATE_KEY: ${{ secrets.TAURI_SIGNING_PRIVATE_KEY }}
          TAURI_SIGNING_PRIVATE_KEY_PASSWORD: ${{ secrets.TAURI_SIGNING_PASSWORD }}
          APPLE_CERTIFICATE: ${{ secrets.APPLE_CERTIFICATE }}
          APPLE_CERTIFICATE_PASSWORD: ${{ secrets.APPLE_CERTIFICATE_PASSWORD }}
          APPLE_ID: ${{ secrets.APPLE_ID }}
          APPLE_TEAM_ID: ${{ secrets.APPLE_TEAM_ID }}
          APPLE_PASSWORD: ${{ secrets.APPLE_PASSWORD }}
        with:
          projectPath: apps/desktop
          args: ${{ matrix.args }}
          tagName: v__VERSION__
          releaseName: "Adham Desktop v__VERSION__"
          releaseDraft: true
          prerelease: false
```

---

## 10. Environment Variables

### `.env.example`

```bash
# ── Model API ────────────────────────────────────────────────────────
ANTHROPIC_API_KEY=sk-ant-...

# ── Sidecar ──────────────────────────────────────────────────────────
# Set by Tauri at runtime — do not set manually in dev
SIDECAR_PORT=18432
SIDECAR_SECRET=dev-secret-change-in-prod

# ── Database ─────────────────────────────────────────────────────────
# Resolved at runtime from OS app data dir
# DATABASE_URL=sqlite:///.../.local/share/adham-desktop/db/adham_desktop.db

# ── Logging ──────────────────────────────────────────────────────────
LOG_LEVEL=info
# Options: trace | debug | info | warn | error

# ── Feature flags ────────────────────────────────────────────────────
ENABLE_COMPUTER_USE=false
ENABLE_SCHEDULED_TASKS=false

# ── Tauri build signing (CI only) ────────────────────────────────────
# TAURI_SIGNING_PRIVATE_KEY=...
# TAURI_SIGNING_PRIVATE_KEY_PASSWORD=...
```

---

## 11. Biome Configuration (Linting + Formatting)

```json
// biome.json
{
  "$schema": "https://biomejs.dev/schemas/1.9.0/schema.json",
  "vcs": {
    "enabled": true,
    "clientKind": "git",
    "useIgnoreFile": true
  },
  "files": {
    "ignoreUnknown": false,
    "ignore": [
      "node_modules",
      "dist",
      ".vite",
      "src-tauri/target",
      "coverage",
      "playwright-report"
    ]
  },
  "formatter": {
    "enabled": true,
    "indentStyle": "space",
    "indentWidth": 2,
    "lineWidth": 100,
    "lineEnding": "lf"
  },
  "linter": {
    "enabled": true,
    "rules": {
      "recommended": true,
      "correctness": {
        "noUnusedVariables": "error",
        "noUnusedImports": "error"
      },
      "security": {
        "noDangerouslySetInnerHtml": "error"
      },
      "suspicious": {
        "noExplicitAny": "warn",
        "noConsole": "warn"
      }
    }
  },
  "javascript": {
    "formatter": {
      "quoteStyle": "single",
      "trailingCommas": "es5",
      "semicolons": "asNeeded"
    }
  },
  "typescript": {
    "formatter": {
      "quoteStyle": "single"
    }
  }
}
```

---

## 12. Git Configuration

### `.gitignore`

```gitignore
# Node
node_modules/
.turbo/
dist/
.vite/
coverage/
playwright-report/

# Rust
target/
Cargo.lock.bak

# Python
__pycache__/
*.pyc
.venv/
dist/
build/
*.egg-info/
.mypy_cache/
.ruff_cache/
.pytest_cache/

# Tauri
apps/desktop/src-tauri/target/
apps/desktop/src-tauri/binaries/orchestrator*
!apps/desktop/src-tauri/binaries/.gitkeep
!apps/desktop/src-tauri/binaries/README.md

# Database
*.db
*.db-shm
*.db-wal

# Secrets
.env
.env.local
.env.*.local

# OS
.DS_Store
Thumbs.db

# IDE
.idea/
.vscode/settings.json
*.swp
```

### `.github/CODEOWNERS`

```
# Rust crates + Tauri shell — security-sensitive
/crates/                    @ilyass-motya
/apps/desktop/src-tauri/    @ilyass-motya

# Python services
/services/                  @ilyass-motya

# Shared types — breaking changes require review
/packages/ipc-types/        @ilyass-motya
/packages/shared-types/     @ilyass-motya

# CI/CD pipelines
/.github/                   @ilyass-motya
```

---

## 13. Developer Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/inopsio/adham-desktop.git
cd adham-desktop

# 2. Run bootstrap (verifies prereqs + installs everything)
./tools/scripts/bootstrap.sh

# 3. Copy environment file
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY

# 4. Start full dev environment (Tauri + Vite HMR + FastAPI sidecar)
pnpm dev:all

# ── Individual commands ──────────────────────────────────────────────
# Tauri desktop app only (UI + shell)
pnpm --filter @adham-desktop/app dev:tauri

# FastAPI sidecar only
cd services/orchestrator && uv run uvicorn src.main:app --reload --port 18432

# Run all tests
pnpm test

# Run Rust tests only
cargo test --workspace

# Run Python tests only
cd services/orchestrator && uv run pytest

# Type check everything
pnpm type-check

# Lint everything
pnpm check

# Build production Tauri app (requires sidecar built first)
pnpm sidecar:build
pnpm build:tauri

# Security audit (TS + Rust + Python)
pnpm audit
```

---

## 14. Phase 0 Verification Mapping

Each Phase 0 verification item from `tech-stack-decision.md` maps to a specific location in this repo:

| Verification | Location |
|---|---|
| 10.1 Capability manifest permission scope | `apps/desktop/src-tauri/capabilities/` |
| 10.2 FastAPI SSE streaming latency | `services/orchestrator/src/routers/tasks.py` + `apps/desktop/src/hooks/useTaskStream.ts` |
| 10.3 MCP stdio process spawning | `crates/process-supervisor/src/spawn.rs` + `tools/mcp-test-server/` |
| 10.4 Multi-window preview pane | `apps/desktop/src-tauri/src/commands/workspace.rs` + preview window in `tauri.conf.json` |
| 10.5 PyInstaller sidecar build | `tools/sidecar-builder/` + `.github/workflows/tauri-build.yml` |
| 10.6 Rust ↔ Python port handshake | `apps/desktop/src-tauri/src/state/sidecar_state.rs` + `apps/desktop/src/lib/sidecar.ts` |
| 10.7 SQLite initialization | `services/orchestrator/src/db/` + Alembic migrations |
| 10.8 API version lock | `apps/desktop/package.json` `@tauri-apps/api@^2` + `Cargo.toml` `tauri = "2"` |
