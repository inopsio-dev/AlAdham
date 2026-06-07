# 0006 — v1 pricing and tiers

- **Status:** Accepted
- **Date:** 2026-06-07
- **Deciders:** Product owner
- **Inherits from:** `0001-tech-stack.md`, `0002-v1-scope-and-identity.md`, `0004-multi-provider-model-gateway.md`

---

## Context

Pricing and tiering affect almost every surface of the product: the model gateway, the settings UI, the entitlements table, the billing flow, the error UX, and the marketing surface. They are also a decision that is hard to reverse quietly: changing a tier boundary after launch affects paying users.

Per `0002-v1-scope-and-identity.md`, the v1 account tier was set to **free live account** (Ollama cloud as the base starter). The user has since clarified that there is also a **paid tier** in v1, modeled after OpenCode Go.

This ADR decides the **v1 tier structure**. The exact entitlements per tier are tracked as TBDs in `docs/08-known-unknowns/open-questions.md` and will be filled in as the model gateway and billing are implemented.

---

## Decision

Al Adham ships with **two tiers in v1**:

1. **Free live account — Ollama cloud as the base starter.**

   - The user signs in (Auth0, per `0002-v1-scope-and-identity.md`) and immediately has a working product.
   - The default model is **Ollama cloud**, accessible without an additional API key.
   - Other first-class providers (Anthropic, OpenAI, Kimi, DeepSeek, MiniMax — per `0004-multi-provider-model-gateway.md`) are accessible if the user brings their own API key.
   - Free-tier rate limits apply; the user is informed of the limits and the upgrade path.
   - The free tier is the only entry point: there is no trial, no credit card, no time-limited "free pro."

2. **Go subscription — premium model providers.**

   - The Go subscription is a paid tier, modeled in spirit after OpenCode Go: a simple, single subscription that unlocks premium model access on top of the free starter.
   - The Go subscription **unlocks premium provider entitlements** beyond the Ollama cloud free starter.
   - The Go subscription is **per-account** by default; whether per-workspace is also supported is a TBD.
   - The Go subscription is **opt-in**. The free tier is fully functional and not crippled.

**The exact list of premium providers, the rate limits, the Go plan price, and the per-tier usage caps are not decided by this ADR.** They are tracked as TBDs in `docs/08-known-unknowns/open-questions.md` and will be specified in a follow-up ADR or in the billing / entitlements spec.

---

## Consequences

### Positive

- **Lowest possible entry friction.** A user can sign up, sign in, and use Al Adham without a credit card.
- **Clear upgrade path.** The Go subscription is an obvious, simple step up from the free tier; the user knows what they are paying for.
- **Aligned with the multi-provider gateway.** Tiering is layered on top of the model gateway (`0004`), not bolted onto a single provider.
- **No dark patterns.** The free tier is genuinely useful; the paid tier is genuinely more capable.

### Negative / risks

- **Free-tier cost.** Every free user costs us Ollama cloud inference. *Mitigation:* rate limits and clear entitlement caps protect the unit economics; the user sees limits before they hit them.
- **Pricing perception risk.** If the Go plan is seen as overpriced for the value it unlocks, adoption stalls. *Mitigation:* the entitlements are a separate decision; the price is a follow-up ADR informed by usage data.
- **Tiering is hard to change later.** Once users are on a tier, changing entitlements is a churn event. *Mitigation:* this ADR is the *structure*, not the *numbers*; numbers can be tuned within the structure.
- **Inferred feature gating.** A user on the free tier may infer that "premium" features are second-class, even when they are first-class in their tier. *Mitigation:* the UI treats free and Go as first-class tiers with clear, named capabilities — not as "basic" and "premium."

### Operational

- The free / Go split is the only tier structure in v1. Team and enterprise tiers are explicitly out of scope.
- Tier entitlements are enforced at the **model gateway** for model-related limits, and at the **autonomy layer** for autonomous-run limits.
- Tier display is in the settings UI; entitlements are visible, not hidden.
- The Go subscription is sold and managed in-product in v1, not via an external billing portal (TBD if this is a v1 commitment or a v1.1 follow-up).

---

## Alternatives considered

- **Free only in v1, no paid tier.** Rejected because the user has confirmed a paid tier is in v1, and the multi-provider gateway has provider costs the free tier alone cannot cover for power users.
- **Free, Pro, Team, Enterprise in v1.** Rejected because pricing complexity is a v1 anti-pattern. Two tiers is the smallest structure that supports both the free and paid goals.
- **Per-workspace Go plans (each workspace has its own subscription).** Deferred — the per-workspace question is a TBD. v1 default is per-account.
- **Free trial of Go.** Rejected for v1 because it complicates the funnel without a proven need; the user has not asked for it.
- **Hard feature gating by tier** (e.g., "MCPs are Go-only"). Rejected because the principles in `AGENTS.md` and the unification story require that core features (skills, MCPs, plugins, coding agents) are usable on the free tier. Tiering is primarily about *model access*, not feature access.
