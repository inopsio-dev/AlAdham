Skills, Plugins, and Connectors
This document defines the customization and external-integration stack for a Adham Desktop clone, covering skills, plugins, connectors, and the trust boundaries between them.
 Public Cowork material presents these as distinct but composable layers gathered under a single Customize surface in Adham Desktop.
 For a clone, these concepts should remain separate in the data model even if the UI groups them together.

Why this layer matters
Anthropic presents plugins, skills, and connectors as one of the main ways Cowork becomes tailored to a role, team, or company.
​ Community descriptions also show that this layer is what turns Adham from a general assistant into a domain-specific work system.
 A clone that ignores this customization stack will feel like a chat app with file access rather than a true desktop work platform.

The three core concepts
The surfaced ecosystem consistently treats skills, connectors, and plugins as three related but different concepts.
​ Skills are task instructions or capabilities, connectors are integrations with external services or tools, and plugins are bundles that package multiple elements together for a job function or workflow.
 The clone should preserve this separation because it makes installation, trust, permissions, and reuse much easier to reason about.

Skills
Community guides describe skills as reusable task-specific instructions that Adham can apply when a task matches the need, and some sources also describe built-in file-oriented skills such as working with PDFs, spreadsheets, and presentations.
 In clone terms, a skill should be a structured behavioral unit that tells the system how to approach a class of work, what inputs it expects, what outputs it prefers, and what tools it may need.
 Skills should be lightweight, composable, and easy to toggle per user or per project.
​
​

Connectors
Connectors extend Adham into external services, databases, applications, and tool endpoints.
 Public explanations describe a connector flow as authentication, permission grant, tool registration, and then runtime querying or action execution against that connected service.
​ A clone should therefore model connectors as authenticated capability providers that expose well-scoped tools and data surfaces into the task engine.

Plugins
Anthropic’s help center says a plugin bundles together skills, connectors, and sub-agents into a single package so users get a ready-to-go setup for a role or workflow.
​ Anthropic’s public plugin repository similarly describes plugins as bundles of skills, connectors, slash commands, and sub-agents for specific job functions.
​ A clone should therefore treat a plugin as a packaging and distribution layer, not as a single runtime primitive.

Suggested hierarchy
A clone should implement the stack in this order: skills at the bottom, connectors beside them as external capability providers, and plugins above both as distribution bundles.
 This makes plugins easy to install and update while preserving direct management of individual skills and connectors when advanced users need fine control.
 It also aligns with the observed Cowork mental model where Customize is one place, but each item type still behaves differently.
​

Suggested data model
The clone should use separate registries for each layer.

skills, for reusable instruction modules with metadata, triggers, and expected outputs.

connectors, for authenticated external integrations with scopes, tokens, and tool declarations.

plugins, for bundles that reference one or more skills, connectors, commands, and optional sub-agents.

This registry split will make versioning, permissions, installation, and troubleshooting much cleaner.

Skill design
A good clone skill should contain a name, description, trigger hints, optional slash-command alias, required inputs, preferred workflow, output contract, and tool requirements.
 The role of a skill is not just to store text instructions but to shape how the task engine solves a repeatable type of problem.
 This means skills should be inspectable and editable by advanced users rather than hidden inside opaque binaries.
​
​

Connector design
A connector should define service identity, authentication type, granted scopes, tool surface, data operations, and policy boundaries.
 Because connectors can read or act on external systems, they should be treated as high-trust assets with explicit auth state, scope review, and revocation flows.
 The clone should also distinguish read-only connectors from mutating connectors in both the data model and the UI.
​

Plugin design
A plugin should declare bundled components, install source, version, compatibility, update policy, and optional onboarding or customization flows.
 Anthropic’s help center says the plugin Customize action opens a Cowork task that helps tailor the plugin to the user’s workflow.
​ A clone should copy that idea by letting plugin customization launch a guided task that edits bundled skills, connector settings, and defaults instead of forcing manual JSON editing.

Install scopes
Public walkthroughs indicate Cowork can install some items for a project or for the user more broadly.
​ A clone should therefore support at least two install scopes: user-global and project-local.
​
​ Global scope is useful for personal standard workflows, while project scope keeps experimental or client-specific customizations isolated.
​

UI organization
Anthropic’s help center says the Adham Desktop Cowork sidebar has a Customize area that brings together plugins, skills, and connectors.
​ The clone should preserve that unified entry point because it reduces discovery friction and reinforces the idea of a single customization stack.
 Inside it, each item type should still have its own views for browsing, configuration, permissions, logs, and uninstall actions.

Commands and invocation
Public plugin descriptions mention slash commands as part of plugin bundles.
 The clone should allow skills or plugins to register invocation shortcuts such as slash commands, quick actions, or task templates that seed the task engine with the right context.
 This makes custom workflows easier to discover than expecting users to remember long natural-language prompts.
​

Sub-agents inside plugins
Anthropic’s plugin descriptions include sub-agents as part of bundled functionality.
 The clone should support plugin-defined sub-agents, but each sub-agent should still run under the platform’s core task-engine rules for tools, permissions, and approvals.
 Packaging sub-agents inside plugins should not give them a privileged escape hatch around the normal trust model.
​

Trust boundaries
The trust model should differ across the three layers.
 Skills mainly affect behavior and prompting, connectors affect access to external systems, and plugins affect composition, distribution, and often auto-updating behavior.
 A clone should therefore show different warning levels and review screens for each layer rather than using one generic install dialog for all customizations.

Permissions and risk
Connectors generally carry the highest external-risk surface because they involve authentication and remote service access.
 Plugins carry packaging risk because they may bundle multiple components and update over time.
 Skills usually carry lower direct system risk, but they can still shape behavior in sensitive ways, so the clone should always let users inspect, disable, and scope them.

Update model
Community reporting suggests plugins can offer auto-updating behavior, while skills often require manual upload and update flows.
​ A clone should support distinct update policies by item type: manual for local skills, review-based for connectors, and optional auto-update for signed plugins.
 Auto-updates should never silently expand permissions or connector scopes without reapproval.

Organization and team controls
Community descriptions indicate teams and enterprises may distribute or enable skills, connectors, and plugins at the org level.
​ A clone meant for team use should therefore support publisher identity, org catalogs, approval workflows, forced-install or allowed-install policies, and visibility controls.
​ These controls matter because a role-based plugin marketplace is one of the clearest paths from personal productivity tool to enterprise platform.

Recommended first implementation
The first implementation should support local skills, authenticated connectors, and installable plugins that bundle both into reusable workflows.
 It should also provide a unified Customize screen with item-type-specific settings, permission review, and enable or disable toggles.
​ After that, the clone can add org-level publishing, signed plugin feeds, update channels, and richer command or sub-agent ecosystems.