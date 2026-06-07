# 0004 — Multi-provider model gateway

- **Status:** Accepted
- **Date:** 2026-06-07
- **Deciders:** Product owner
- **Inherits from:** `0001-tech-stack.md`, `0002-v1-scope-and-identity.md`, `0003-unified-workspace-convention.md`, `0006-v1-pricing-and-tiers.md`

---

## Context

Al Adham is positioned as the **unifying shell for fragmented AI tooling**. That promise is hollow if the user is locked to a single model provider. The user must be able to:

- Pick the model that best fits the task (cost, capability, latency, language).
- Switch providers without losing context, memory, or task state.
- Bring their own API keys (or sign in via a provider's OAuth) and run the same flow on multiple providers.
- Reason about provider behavior (errors, rate limits, capability differences) without it bleeding into every surface of the product.

Per `0002-v1-scope-and-identity.md`, Auth0 handles **identity**; per `0006-v1-pricing-and-tiers.md`, the **Go subscription** unlocks premium providers on top of the Ollama cloud free starter. This ADR decides the **model gateway** that ties it all together.

---

## Decision

Al Adham ships with a **multi-provider model gateway** in v1:

1. **The model gateway is a single internal interface** that the rest of the platform calls. No surface or feature knows which provider it is talking to.
2. **The first-class providers in v1 are:**
   - **Anthropic**
   - **OpenAI**
   - **Kimi**
   - **DeepSeek**
   - **MiniMax**
   - **Ollama cloud** (the default starter, free-tier)
3. **The user picks the model from a single settings page.** Per-workspace default model and per-task override are both supported.
4. **Adding a new provider is an adapter, not a feature change.** The gateway exposes a stable internal contract; new providers plug in by implementing that contract.
5. **Provider-specific quirks (rate limits, error shapes, capability flags) live inside adapters.** They do not leak into product code.
6. **Provider entitlements are tied to the user's account tier** (free vs. Go subscription). The gateway checks entitlements before issuing a call.

The exact entitlements per tier and whether GitHub Models is in v1 are tracked as TBDs in `docs/08-known-unknowns/open-questions.md` and are not part of this ADR.

---

## Consequences

### Positive

- **No vendor lock-in for the user.** Switching providers is a setting, not a migration.
- **Per-task optimization.** The user can run a small fix on a cheap Ollama model and a hard architectural question on a stronger Anthropic or OpenAI model.
- **Negotiation power.** A multi-provider gateway makes Al Adham less vulnerable to any single provider changing terms, pricing, or availability.
- **Clean internal contract.** Adapter-per-provider means the rest of the product stays small.

### Negative / risks

- **Adapter maintenance.** Each provider has a moving API. Six first-class providers means six adapters to keep current. *Mitigation:* adapter boundaries are sharp; per-provider quirks are isolated; the gateway is the only place that knows about them.
- **Capability heterogeneity.** Different providers support different context windows, tool formats, and feature sets. The product must not assume parity. *Mitigation:* the gateway exposes capability flags; surfaces that depend on a capability (e.g., a long-context view) check before assuming.
- **Error UX complexity.** A failure can be a provider outage, a rate limit, an entitlement denial, a bad API key, or a model-specific issue. *Mitigation:* the gateway translates to a small set of normalized error categories that the rest of the product handles.
- **Billing trust.** Routing model calls to a paid provider without the user's consent would be a serious trust failure. *Mitigation:* the gateway requires an explicit, persisted per-provider entitlement (configured in settings) before any call.

### Operational

- Provider adapters live in a dedicated module of the Python sidecar (per `0001-tech-stack.md`). They are the only place in the product that imports a provider's SDK.
- The model settings surface (`docs/04-features/settings/models.md`, legacy-framed and to be rewritten) is the user-facing entry point to the gateway.
- The first-class v1 list is documented; adding a new first-class provider after v1 requires a new ADR.

---

## Alternatives considered

- **Single provider (e.g., Anthropic only).** Rejected because it directly contradicts the "unifying shell" position and locks the user.
- **Multi-provider but with a primary "house" provider.** Rejected because it recreates a soft lock-in. The gateway treats all providers symmetrically; the user's choice is the priority.
- **Use a third-party aggregator library as the gateway.** Rejected for v1 because the principles in `AGENTS.md` (no vendor lock-in, portable) apply to the gateway itself. A thin custom gateway with adapter-per-provider is smaller and more transparent than wrapping a third-party library that does this implicitly.
- **Provider-agnostic prompt routing via an LLM.** Rejected as a v1 approach. The gateway is a *routing* layer, not a *reasoning* layer.
