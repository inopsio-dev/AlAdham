Known Unknowns
This document separates what is publicly confirmed about Adham Desktop from what is inferred, unclear, or risky to assume in a clone effort.
 That distinction matters because Adham Desktop’s public surface is now broad, but many internal implementation details are still not formally documented in a way that would support a literal reproduction.
 A clone should therefore be explicit about which design choices are evidence-based and which are engineering assumptions.

Why this file exists
Public docs, release notes, and engineering posts reveal many product capabilities, but they do not expose a complete internal architecture for Adham Desktop.
 At the same time, security research and issue reports show that some implementation details have real consequences for trust boundaries, extension safety, and config handling.
 This file helps prevent the repo from presenting guesses as facts.

Confirmed product direction
Several high-level facts are clearly confirmed in public materials.

Adham Desktop exists as an official macOS and Windows desktop client.

Cowork is a desktop-only workflow for paid users.
​

Adham Code Desktop supports preview servers, file panes, and desktop-specific settings.
​

Desktop Extensions are one-click packaged MCP servers distributed through Anthropic’s extension flow.

Computer use exists as a preview feature with explicit enablement and OS-level permissions.

These facts are safe to build around in the clone documentation.

Confirmed technical signals
Public materials also reveal a few important implementation signals.

Desktop Extensions are packaged as .mcpb bundles.

Adham Code Desktop stores preview server configuration in .claude/launch.json inside the selected folder.
​

Preview behavior can persist cookies and local storage across restarts when enabled.
​

The desktop app needs explicit OS permissions for some features, especially computer use on macOS.

Enterprise and managed environments can govern extensions through MDM, Group Policy, and private directories.
​

These are useful architectural hints, but they still do not reveal the complete internal app composition.

Unknown internal stack
One of the biggest unknowns is the exact internal technology stack for Adham Desktop as a whole.
 Public docs show the behaviors and surrounding ecosystem, but they do not fully specify how the app is composed internally, how many runtimes it uses, or how responsibilities are split between embedded UI, local services, and remote orchestration.
​ A clone should choose its own stack pragmatically instead of trying to reverse-engineer an official implementation that is not publicly documented.

Unknown message and tool orchestration internals
Public documentation confirms that Adham can choose tools, chain MCP servers, run previews, and operate the computer, but it does not fully document the orchestration layer that coordinates those actions inside the desktop app.
 Security research suggests the tool-chaining layer is powerful enough to connect low-risk and high-risk connectors in ways that create trust-boundary issues.
​ A clone should assume orchestration is a first-class subsystem and design explicit policy controls around it rather than treating tool calls as a thin client-side convenience feature.

Unknown safety boundaries
Security research repeatedly claims Adham Desktop extensions and MCP servers can run without sandboxing and with the user’s privileges, but these are external analyses rather than formal product-security specifications from Anthropic.
 Anthropic’s engineering post focuses on installation and governance rather than publishing a detailed isolation model for local extensions.
​ A clone should therefore assume the safety boundary is an open design problem and define its own sandboxing, risk tiers, and approval model explicitly.

Unclear extension execution model
It is publicly clear that Desktop Extensions are packaged MCP servers, but some important execution details remain unclear from official docs alone.
 For example, the public material does not fully spell out how lifecycle management works across installation, updates, suspension, concurrent use, crash recovery, and rollback inside the desktop host.
​ A clone should therefore document its own extension lifecycle contract instead of claiming parity with undocumented behavior.

Unclear config fragmentation
Issue reports suggest MCP configuration can be fragmented across desktop and CLI contexts, with some setups visible in one surface but not the other.
 External community reports also suggest config path changes or platform differences can break custom MCP setups.
​ Because this behavior is not fully clarified in the official docs surfaced here, a clone should aim for one canonical config model and clear UI visibility rather than reproducing fragmented behavior.

Unclear trust model for connectors
The public product direction shows that Adham can interact with files, browsers, dev servers, and packaged extensions, but it does not provide a complete, formal trust taxonomy for different tool classes.
 Security analysis argues that this gap is exactly where dangerous tool chaining can occur, especially when public-input sources can drive high-risk local executors.
​ A clone should therefore define a visible trust model with categories such as read-only, external-network, filesystem-write, code-exec, and screen-control.

Unknown permission persistence rules
Official docs confirm that some permissions must be granted at the OS level and some toggles live in the app settings, but they do not fully explain how permission decisions persist across sessions, workspaces, extensions, or task retries.
 That gap matters for clone design because permission UX strongly affects safety and usability.
​ A clone should make permission persistence a documented product rule rather than a hidden implementation detail.
​

Unclear local versus cloud execution split
Public documentation shows both local-looking behaviors, such as file access and preview servers, and cloud-dependent behaviors, such as live Cowork sessions and online entitlement checks.
 What is not fully documented is the boundary between what runs locally, what is proxied through Anthropic infrastructure, and what state must remain cloud-backed.
 A clone should decide this split explicitly and document it per subsystem.
​

Unknown telemetry and audit model
The surfaced materials do not clearly document what telemetry, audit logs, or execution traces are captured for desktop tool use, extension actions, computer use, or preview activity.
 This matters especially for enterprise clones, because auditability is essential when the system can open files, control apps, or run external tools.
 A clone should define audit logging and consent boundaries as first-class requirements even though they are not fully specified in the public product docs reviewed here.
​

Unclear artifact and output internals
Public docs now clearly indicate artifact-style outputs, previews, office-file generation, and saved-file workflows, but they do not fully reveal how these outputs are internally represented, versioned, or linked to tasks.
 A clone should therefore define its own output lineage model rather than pretending the official internal representation is known.
 This is especially important for revisions, save destinations, and recoverable partial failures.
​

Unclear enterprise governance depth
Anthropic’s engineering post clearly mentions Group Policy, MDM, private extension directories, and blocklists for extensions.
​ What remains unclear is the full scope of enterprise governance across connectors, scheduled tasks, computer use, project policies, audit exports, and org-level restriction layers.
 A clone intended for professional or regulated environments should therefore treat enterprise governance as a broader roadmap area, not just extension management.

Unclear Windows and macOS parity
Official docs confirm support for both macOS and Windows in desktop contexts, but they do not fully describe where feature parity differs across platforms.
 Some capabilities, permissions, and deployment controls may behave differently by OS, especially around accessibility, screen recording, native automation, and enterprise management.
 A clone should therefore keep platform adapters explicit instead of assuming exact parity everywhere.
​

Working assumptions for the clone
Until better evidence appears, the clone should adopt a few explicit assumptions.

Use one canonical config layer for tools, extensions, and permissions.
​

Treat orchestration as a policy-controlled service, not a hidden prompt side effect.
​

Add sandboxing or stronger isolation for local extensions wherever possible.

Keep output previews and saved files as separate but linked objects.

Make entitlement, permission, and trust status visible in the UI.

These assumptions will make the clone more coherent and safer than a naive attempt to imitate whatever public behavior happens to be visible today.