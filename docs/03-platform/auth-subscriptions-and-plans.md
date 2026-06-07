Auth, Subscriptions, and Plans
This document defines the account, authentication, entitlement, and plan-gating model for a Adham Desktop clone.
 Public Anthropic documentation shows that Adham Desktop capabilities are not exposed uniformly across all users, and Cowork in particular is gated by paid plans and, in some cases, additional feature toggles or preview flags.
 A clone should therefore treat identity and entitlements as core platform infrastructure rather than an afterthought layered on top of the desktop client.

Why this layer matters
Anthropic’s help center says Cowork is available only on paid plans and only through the desktop app on supported operating systems.
​ Anthropic’s pricing page also distinguishes between Free, Pro, Max, Team, and Enterprise tiers, with some desktop and enterprise capabilities called out separately.
​ That means a faithful clone needs a clear model for who can log in, what plan they are on, what features they can access, and whether their current desktop session has the required entitlements.

Core entities
The clone should separate four account concepts.

Identity, the user account and login session.
​

Subscription, the billing relationship that determines plan tier.
​

Entitlement, the actual feature access granted to that user or seat.

Device session, the authenticated desktop installation and its local permissions.

This separation matters because a user can be logged in successfully and still lack Cowork, computer use, or enterprise-only capabilities.

Authentication model
The desktop app should use a web-backed sign-in flow with secure local session storage.
 At minimum, the clone should support sign-in, sign-out, session refresh, multi-device sessions, and forced re-authentication for sensitive account changes.
​ If the clone later targets enterprise use, it should also support SSO and admin-managed identity controls similar to what Anthropic highlights for higher-tier deployments.
​

Plan gating
Anthropic’s help center explicitly says Cowork is available only to paid Adham plans, including Pro, Max, Team, and Enterprise, and that Cowork is not available on web or mobile.
​ The clone should therefore gate desktop-only agentic features by plan and by client type instead of assuming that all logged-in users get the same functionality.
​ A clean entitlement system should evaluate at least plan tier, active subscription status, workspace seat type, and feature-preview flags before exposing Cowork entry points.

Suggested plan model
A practical first clone can support these plan concepts.

Plan concept	Likely role
free	Basic assistant access with chat-level features only.
​
pro	Individual paid access, including desktop features such as Cowork where enabled.
max	Higher-usage individual paid access with the same core product areas but larger quotas.
team	Organization-managed access with seat types and shared admin controls.
enterprise	Custom deployment with admin, security, and desktop governance features.
​
The clone should avoid hard-coding feature logic directly to plan names, because enterprise products evolve and seat-level entitlements often differ inside the same named tier.

Entitlement-based design
A clone should expose features according to entitlements rather than raw plan labels.
 For example, one entitlement might allow Cowork access, another might allow computer use, and another might unlock higher usage or organization-wide connector catalogs.
 This is important because Anthropic’s documentation shows that even within supported plans, some features are separately controlled, such as research-preview computer use.
​

Desktop-only features
Anthropic’s help center says Cowork requires the Adham Desktop app for macOS or Windows and is not available on web or mobile.
​ Anthropic also says computer use is available in Cowork and Adham Code through the Adham Desktop app and must be turned on in desktop settings.
​ A clone should therefore evaluate both server-side entitlement and client-side capability before showing a feature as usable.

Feature toggles and previews
Anthropic’s help center describes computer use as a research preview feature for Pro and Max users that must be manually enabled in the desktop app settings before use.
​ The clone should support the same pattern for experimental capabilities: server-side entitlement, local toggle, clear warning text, and runtime permission prompts.
​ This design allows the product to ship advanced features gradually without exposing them blindly to every eligible user.
​

Team and seat complexity
Third-party coverage of Adham pricing suggests that some team features may be seat-dependent rather than universally included for every team member, with premium-style seats receiving Cowork and Adham Code access while standard seats do not.
​ Anthropic’s pricing page also signals that enterprise desktop access and advanced controls are differentiated features.
​ A clone built for organizations should therefore model seat entitlements separately from org membership so admins can assign higher-cost agentic features selectively.

Usage limits and quotas
Public pricing and usage commentary consistently describe Cowork access as tied not only to plan eligibility but also to usage capacity differences between tiers.
 The clone should therefore treat usage allowance as part of the entitlement service, not as a UI-only message.
​ A good model would expose per-feature quotas, rolling windows, remaining allowance, and graceful fallback behavior when the user reaches limits.

Session requirements
Anthropic’s help center says an active internet connection is required throughout a Cowork session.
​ The clone should therefore treat some desktop features as cloud-backed live sessions rather than assuming full offline continuity.
​ If the clone later adds offline-friendly local behaviors, it should clearly distinguish which actions require live entitlement checks and remote orchestration versus which are available locally.
​

Device trust and session storage
Because the desktop client may access local files and connected apps, session security matters more than in a simple browser chat app.
 The clone should store session tokens securely, bind refresh behavior to device trust, and require fresh authentication for high-risk account changes such as billing changes, workspace switching, or enabling powerful preview features.
​ Session expiry should fail safely by pausing active work and prompting for re-authentication rather than silently continuing with stale assumptions.
​

Account switching
The desktop app should support switching between personal and organization contexts without confusing their entitlements.
 This is especially important if one user belongs to multiple workspaces or has a personal Pro plan plus a company-managed Team or Enterprise seat.
​ The clone should therefore surface the active workspace, active seat, and current entitlement summary prominently in settings and onboarding flows.

Billing versus runtime access
A clone should distinguish billing state from runtime feature access.
 For example, a payment issue might affect renewal status, but local app settings, cached entitlements, or workspace seat reassignment could create transitional states that the client must handle gracefully.
​ The entitlement service should be the source of truth for runtime access, while the billing system remains the source of truth for subscription status.
​

Onboarding flow
A clean onboarding flow should check identity, subscription, workspace, desktop version, and feature eligibility before the user enters Cowork.
 If the user lacks access, the clone should explain whether the blocker is plan tier, missing seat assignment, outdated desktop client, unsupported platform, disabled preview toggle, or expired session.
 This reduces confusion and keeps support issues from collapsing into a vague “feature not available” message.
​

Recommended UI surfaces
The clone should expose auth and plan state in several places.

A sign-in and account screen with workspace and plan information.
​

A feature availability screen showing active entitlements such as Cowork access or computer use preview.
​

An upgrade or seat-request flow when the user hits a gated feature.

A usage panel showing current limits, remaining quota, and reset behavior where relevant.

These surfaces keep plan logic visible instead of making the product feel arbitrarily locked.

First implementation priority
The first implementation should support sign-in, secure desktop sessions, plan-aware entitlements, desktop-only feature gating, and clear eligibility messaging for Cowork-style features.
 The second implementation should add workspace seat management, richer usage quotas, feature previews, and enterprise auth controls such as SSO and admin-assigned access.
 Only after that foundation is stable should the clone expand into more complex billing bundles or marketplace-linked entitlement models.
