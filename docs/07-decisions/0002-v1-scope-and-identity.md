# 0002 — v1 scope: macOS only, Auth0 identity, free live-account tier

- **Status:** Accepted
- **Date:** 2026-06-07
- **Deciders:** Product owner
- **Inherits from:** `0001-tech-stack.md` (Tauri v2 + React + Vite + Rust + Python sidecar)
- **Supersedes (partially):** the distribution scope in `0001-tech-stack.md` §1, which previously stated "Ships on macOS and Windows." This ADR narrows v1 to macOS only; `0001` itself remains immutable for the rest of its content.

---

## Context

The v1 launch needs a tight, buildable scope. Three early decisions have rippling effects on architecture, build, distribution, and the rest of the docs:

1. **Which operating system(s) ship in v1.** Going multi-platform in v1 means splitting engineering attention across OS-specific permissions, installers, signing, and testing. Going single-platform lets the team focus on the product itself.
2. **Who handles identity.** A sign-in provider affects the data model, the auth flow, the user data backend, the security review, and the account settings surface.
3. **What account tiers exist at launch.** Tiering affects pricing, gating, the settings UI, the entitlement model, and any rate limiting.

These are decisions that should not be made implicitly inside other docs.

---

## Decisions

### 1. v1 ships **macOS only**

- Apple Silicon is the primary target. Intel macs are supported where the toolchain allows.
- Windows and Linux are **not** in v1. They are deferred and may be revisited after v1 is stable.
- The IDE shell design, the auto-update story, the signing story, and the testing matrix are all sized for a single OS in v1.

### 2. Identity is provided by **Auth0**

- All sign-in flows in v1 route through Auth0. No proprietary auth backend is built in v1.
- Sign-in providers exposed in v1 (email / social / etc.) are a separate decision; what is decided here is that **Auth0 is the IdP, not the user-facing login UI**.
- The product must not store credentials locally; tokens and refresh tokens are handled through the standard Auth0 SDK flow, with the secure store used for refresh tokens only.
- The legacy `docs/03-platform/auth-subscriptions-and-plans.md` (Claude-clone framed) must be rewritten in a future pass to describe the actual Auth0-based flow, not a clone of any other product.

### 3. The v1 account tier is **free live account**

- "Live account" means a real, cloud-backed account (workspaces, memory, settings, entitlements are tied to the account), not a fully local-only account.
- "Free" means the entry point is free to use. No paid, team, or enterprise tier ships in v1.
- Rate limits, model access, and the exact entitlements of the free tier are tracked in `docs/08-known-unknowns/open-questions.md` under "TBD" and are not part of this ADR.
- Paid or other tiers are deferred; if they are added later, they require a new ADR.

---

## Consequences

### Positive

- **Focus.** A single OS, a single IdP, and a single tier let the team concentrate on the IDE and the agent experience, not on platform plumbing.
- **Predictability.** v1 quality is easier to control on one OS than on three.
- **Cheap distribution.** Auth0's free tier can carry v1 sign-in; we are not standing up a custom auth backend in v1.
- **Clear scope.** The "what is in v1" list is unambiguous, which simplifies the build phases doc and the marketing surface.

### Negative / risks

- **No Windows / Linux in v1.** A meaningful share of developer users is on Windows; this decision may exclude them at launch. *Mitigation:* the architecture must keep the door open (no Windows-only assumptions baked into the IPC layer or the build system).
- **Auth0 dependency.** The product depends on a third-party IdP for sign-in. If Auth0 is down, users cannot sign in. *Mitigation:* the auth layer is wrapped behind a thin interface, so swapping IdP later does not require a rewrite.
- **Free tier economics.** A free live account with no paid tier has no direct revenue. *Mitigation:* out of scope for this ADR; tracked separately.
- **Single-OS testing matrix.** macOS-only is a discipline, not just a config; CI and manual testing must reflect it.

### Operational

- The `0001-tech-stack.md` reference to "Ships on macOS and Windows" is partially superseded for the v1 plan only. The rest of `0001` (the stack itself) is unchanged.
- The `00-product/supported-surfaces.md` distribution table now reflects macOS-only.
- The `04-features/settings/account.md` and `03-platform/auth-subscriptions-and-plans.md` docs are still legacy-framed; a future pass rewrites them for the Auth0 / free-tier model.
- All TBDs raised by this decision are tracked in `docs/08-known-unknowns/open-questions.md`:
  - Auth0 tenant model (single vs. multi-tenant)
  - User data backend (where workspaces, memory, settings actually live)
  - macOS signing / notarization mechanism
  - Free-tier rate limits and entitlements

---

## Alternatives considered

- **Multi-OS from v1 (macOS + Windows).** Rejected for v1 because it dilutes focus and doubles the platform-engineering surface. The build system and CI must not make Windows hard to add later.
- **Building our own auth backend in v1.** Rejected because it competes with the actual product for engineering time, and Auth0's free tier is sufficient for v1.
- **Local-only accounts (no cloud account at all) in v1.** Rejected because memory portability and cross-device use are core product principles; a cloud account is the simplest way to honor them in v1.
- **A paid tier in v1.** Rejected because pricing is a separate workstream and the product is not yet ready to be paid for. Free is the right entry point to learn what users actually want.
