Clone Architecture
This document proposes a practical architecture for a Adham Desktop clone based on publicly confirmed product direction and clearly labeled engineering assumptions.
 The goal is not to replicate Anthropic’s undocumented internals, but to build a system that matches the observed capability set: desktop chat, Cowork-style orchestration, MCP tools and extensions, local file access, preview surfaces, computer use, and generated deliverables.
 The architecture therefore favors modularity, policy control, and clear trust boundaries over reverse-engineering guesswork.

Architecture goals
The clone should satisfy six top-level goals.

Support a desktop-native assistant shell rather than a browser wrapper.
​

Support Cowork-style multi-step task execution with saved context and tool use.

Support MCP servers and packaged desktop extensions as first-class integrations.

Support preview, artifacts, and file generation as separate but linked output systems.

Support explicit permission, entitlement, and trust controls.

Support staged rollout from MVP to a more enterprise-ready platform.

These goals reflect the current public product shape better than a minimal chat client would.

High-level modules
The proposed system is made of ten primary modules.

Module	Purpose
Desktop shell	Native app host, windows, menus, tray behavior, updater, OS integration.
​
Conversation UI	Chat views, projects, task panes, artifact panes, history, settings.
Task orchestration engine	Plans and executes Cowork-style multi-step work across tools and outputs.
Model gateway	Sends prompts, receives model responses, streams events, applies plan and entitlement context.
​
Tool runtime manager	Discovers, invokes, and monitors MCP servers, connectors, and local executors.
Extension manager	Installs, enables, disables, updates, and validates packaged desktop extensions.
Preview and artifact service	Hosts live previews, rendered artifacts, and revisionable output objects.
File and workspace service	Manages folder selection, local file access, save destinations, and project-scoped state.
Permission and policy service	Applies trust rules, user approvals, org policies, and feature guardrails.
Identity and entitlement service	Tracks login, plan tier, seat, quotas, and feature availability.
This modular split is easier to reason about than one giant agent process and matches the public evidence that desktop behavior spans UI, config, files, tools, previews, and policy.

Suggested runtime layout
The clone should use a layered runtime with a native host, a UI layer, and a supervised local services layer.
 The desktop shell owns OS integration and secure local storage, while the UI process renders user-facing surfaces such as chat, preview, artifacts, and settings.
​ Behind that, a supervised local services layer should run the task orchestrator, tool runtime manager, extension manager, and local policy services so they can be monitored and restarted independently.

Core request flow
A normal task should move through a predictable flow.

The user submits a task in chat or Cowork mode.
​

The conversation UI sends the task to the task orchestration engine with workspace, entitlement, and permission context.

The orchestration engine requests model reasoning and chooses whether tools, previews, extensions, or file outputs are needed.

The tool runtime manager invokes approved MCP servers or local executors under policy control.

Results are streamed back into chat, artifact previews, and file-generation steps.

The output layer writes files, updates lineage, and exposes open or revise actions.

This flow makes orchestration explicit and auditable.

Desktop shell
The desktop shell should own native menus, notifications, app settings, OS-level permissions, secure token storage, file-picker access, and update delivery.
 It should also broker high-risk actions such as computer use enablement, screen capture access, accessibility automation, and privileged filesystem operations through user-visible prompts.
​ This keeps the riskier OS-facing capabilities out of the purely presentational UI layer.

Conversation and project UI
The UI should not be just one chat transcript.
 It should include conversation threads, project or workspace navigation, a tool-status pane, artifact and preview panes, deliverables lists, and settings for permissions and connected tools.
 Public Adham Desktop behavior suggests users need multiple adjacent surfaces to steer tasks, inspect results, and manage context.

Task orchestration engine
The orchestration engine is the center of the clone.
 It should manage multi-step tasks, maintain execution state, choose when to ask for permission, track which tools have run, and connect previews or files back to the originating task.
 Because public product behavior now includes Cowork, computer use, scheduled tasks, and generated outputs, the clone should treat orchestration as a persistent service rather than a one-shot prompt helper.

Model gateway
The model gateway should be responsible for streaming completions, structured tool-call intents, attachment handling, system-level policy injection, and error normalization.
 It should remain separate from the orchestrator so the clone can swap providers, add caching, or route different tasks to different backends later.
​ The gateway should also attach entitlement, policy, and workspace context to every request so the model never operates as if it has unrestricted access by default.

Tool runtime manager
The tool runtime manager should normalize all executable capability providers under one contract.
 That contract should cover MCP servers, packaged extensions, local filesystem tools, preview actions, browser helpers, and future connectors, even if their transports differ.
 The manager should handle discovery, health checks, startup and shutdown, structured invocation, result validation, timeout handling, and retry policies.

MCP integration layer
MCP should be the primary integration protocol because public Adham Desktop and Adham Code material consistently centers it for local tools and external context.
 The clone should support both manually configured MCP servers and packaged one-click extensions that install local MCP capabilities.
 Internally, all MCP providers should pass through the same trust and permission system regardless of whether they came from raw config or packaged installation.

Extension manager
The extension manager should install and supervise packaged local integrations, validate manifests, verify package integrity, manage version upgrades, and expose enable or disable controls.
 Anthropic’s extension architecture and external ecosystem references make it clear that packaged local MCP servers are a major usability layer on top of raw MCP configuration.
 For the clone, that means extensions should be treated as deployable units with lifecycle and governance, not just as renamed config entries.

File and workspace service
The file and workspace service should manage selected folders, project roots, scoped permissions, recently opened workspaces, and file action history.
 It should also own the canonical save-destination logic for generated outputs, because public Cowork behavior emphasizes working inside a chosen folder and saving results there.
​ This service should be separate from the tool runtime manager so plain file handling remains stable even if tool configurations change.

Preview and artifact service
The preview and artifact service should host live previews, generated artifact objects, render pipelines, and output lineage.
 Adham Code Desktop docs explicitly show a preview subsystem backed by project configuration in .claude/launch.json, including auto-detected or manually edited dev-server commands.
​ The clone should generalize this idea into a managed preview subsystem that can support coding previews, rendered docs, charts, and other revisionable artifact views.

File generation service
The clone should treat file generation as its own service even when the same task also creates artifacts.
 This service should own export adapters, write-to-disk operations, retry-safe temp staging, post-write validation, and file lineage metadata for outputs such as documents, spreadsheets, presentations, PDFs, or edited local source files.
​ That separation keeps durable outputs reliable and recoverable.

Permission and policy service
This service is critical because the public product surface includes file access, computer use, extensions, and local executors.
 It should manage trust classes, approval prompts, persistent grants, per-workspace rules, org policy overrides, and deny or allow decisions at runtime.
 A recommended minimum trust taxonomy is read-only, local-write, external-network, code-exec, credentialed-connector, and screen-control.

Identity and entitlement service
The identity and entitlement service should track signed-in account, active workspace, plan tier, seat type, enabled previews, and remaining usage allowances.
 The rest of the system should read capabilities from this service rather than assuming that every desktop user can access the same features.
​ This is especially important for Cowork, computer use, admin-governed extensions, and any future premium automation layer.

Scheduling subsystem
Scheduled tasks should be added as a first-class subsystem connected to the orchestrator rather than implemented as ad hoc timers.
​ This subsystem should store schedules, triggers, job definitions, runtime history, failure states, and permission revalidation rules for future execution.
​ That design matches the observed product shift from interactive prompting to planned recurring work.

Data model recommendations
A practical first architecture should define a small set of durable objects.

UserSession, for login and active workspace context.

Workspace, for local project root, permissions, and settings.

Conversation, for message history and task context.
​

TaskRun, for one orchestrated execution with state, tools used, and outputs.

ToolProvider, for MCP servers, extensions, and built-in executors.

Artifact, for preview-oriented outputs and revision chain metadata.

GeneratedFile, for saved outputs, destination paths, and export lineage.
​

PermissionGrant, for stored approvals and policy decisions.
​

These objects are enough for an MVP while leaving room for enterprise audit layers later.

Trust zones
The system should be designed around visible trust zones.

Untrusted input zone, including prompts, pasted content, remote pages, and public connectors.
​

Model planning zone, where reasoning can propose but not directly execute high-risk actions.

Controlled tool zone, where approved MCP servers and built-in tools execute with scoped permissions.

Sensitive local zone, including filesystem write access, credentials, browser sessions, and screen control.

Enterprise governance zone, where org policy, extension allowlists, and audit requirements apply.

Designing around zones reduces the chance of dangerous hidden escalation paths.
​

Suggested MVP scope
The MVP should include desktop chat, workspace selection, basic MCP support, manual config editing, preview for coding workflows, artifact history, file export, and a visible permission system.
 It should not initially include unrestricted computer use, public extension marketplaces, or highly autonomous scheduled tasks without review checkpoints.
 This keeps the first release useful while reducing the highest-risk attack surfaces.

Suggested V2 scope
The second phase can add packaged extensions, richer org governance, scheduled tasks, deeper artifact sharing, and carefully bounded computer-use capabilities.
 By this stage, the clone should also add stronger audit logs, provider health dashboards, role-based admin controls, and better failure recovery for long-running orchestration.
 That progression matches the public trend in Adham Desktop from local assistant shell to governed automation platform.

Build recommendation
A practical implementation stack could use a desktop host framework, a modern web UI, a local supervisor process, and separate worker processes for tool execution and previews, but that is an engineering choice rather than a claim about Anthropic’s private stack.
 The important architectural principle is separation of concerns: UI, orchestration, tools, outputs, identity, and policy should not collapse into one process or one settings file.
 Following that principle will produce a clone that is easier to extend, safer to operate, and more faithful to the public product direction than a monolithic prototype would be.