Adham Desktop Technical Specification
This document translates the publicly visible Adham Desktop capability set into a technical specification for a clone implementation.
 It focuses on system behaviors, configuration surfaces, runtime boundaries, packaging expectations, and technical contracts rather than product positioning.
 Because Anthropic has not published a complete internal desktop spec, this file combines confirmed public behavior with explicit engineering recommendations for the clone.

Spec goals
The clone should satisfy the following technical goals.

Provide a desktop-native runtime for chat, tools, files, previews, and generated outputs.

Support both manually configured and packaged MCP-based integrations.

Separate UI rendering, orchestration, tool execution, preview hosting, and file export into independently managed subsystems.

Enforce explicit permission, policy, and entitlement checks before any sensitive local action.

Maintain a stable configuration model across projects, user scope, and managed environments.

These goals should drive implementation decisions throughout the clone.

Supported host platforms
 Public Anthropic documentation confirms supported desktop environments on macOS and Windows for Adham Desktop contexts.
 The clone should therefore target macOS and Windows first and treat Linux support as a separate engineering choice rather than assumed parity.
 Platform abstraction should be built into permission handling, file dialogs, updater logic, and computer-use adapters from the beginning.

Runtime structure
The clone should use a multi-process desktop architecture instead of a single all-powerful app process.
 At minimum, there should be a host process, a UI process, and one or more supervised worker processes for orchestration, tool execution, previews, and file export.
 This structure improves isolation, fault containment, and debuggability for long-running or high-risk workflows.
​

Core subsystems
The minimum technical subsystem set should include the following services.

Subsystem	Required responsibilities
Host shell	Windows, native menus, update flow, secure storage, OS permissions, file dialogs.
UI renderer	Chat, projects, previews, artifact panes, task views, settings, extension screens.
Orchestrator	Multi-step task execution, task state, tool planning, approval checkpoints.
Model client	Streaming model calls, attachment handling, structured tool intents, response normalization.
​
Tool runtime	MCP server communication, lifecycle control, tool discovery, invocation logging.
Extension service	Install, validate, upgrade, enable, disable, and inspect packaged extensions.
Preview service	Dev-server preview, artifact rendering, local webview support, refresh control.
​
Export service	Durable file generation, save destination handling, retry-safe writes, lineage tracking.
Policy service	Trust tiers, permission persistence, org restrictions, risk enforcement.
Identity service	Sessions, plan entitlements, workspace seat context, feature availability.
Each subsystem should expose a clear contract and avoid direct hidden coupling to the UI.

Conversation contract
Every conversation should be represented as a durable object containing messages, attachments, active workspace, task references, artifacts, and generated files.
 Conversations should support streaming updates, structured task events, and later reopening with state continuity.
 A task-oriented desktop clone should not model the entire system as plain text history alone.
​

Task execution contract
Each orchestrated run should be stored as a TaskRun with a defined lifecycle.

Required states:

created

planning

waiting_for_approval

running

paused

completed

failed

cancelled

Each TaskRun should record requested objective, plan steps, tools invoked, permissions requested, outputs created, and final status.
 This record is necessary for traceability, debugging, and later automation features such as scheduled tasks.

MCP support
MCP should be the primary tool protocol for the clone because public Adham Desktop and Adham Code documentation consistently center MCP for local server connectivity and extension packaging.
 The tool runtime should support local MCP servers, packaged extension-backed MCP servers, and future remote or managed MCP providers under one logical abstraction.
 Each provider should expose manifest metadata, tools, health state, permission class, and invocation history.

Desktop extension packaging
Anthropic’s engineering post and help documentation show that Desktop Extensions are packaged as .mcpb bundles and installed through a dedicated extensions UI inside Adham Desktop.
 Anthropic also notes that .dxt was the earlier naming convention and that .mcpb is the newer bundle extension for the same concept.
​ The clone should therefore support .mcpb as the canonical packaged extension format and optionally recognize .dxt for compatibility if desired.
​

Extension bundle requirements
Public Anthropic guidance says the only required file in a Desktop Extension is manifest.json, with the host providing a built-in Node.js runtime for extension execution.
​ The clone should therefore define a package loader that validates a manifest, unpacks or mounts the bundle, resolves runtime dependencies allowed by policy, and registers exposed MCP tools.
 Even if the clone later supports multiple runtimes, the first implementation should have one predictable packaged-extension runtime to reduce complexity.
​

Extension install flow
Anthropic’s help center describes two extension install paths: browsing the public directory from Settings > Extensions and installing custom .mcpb files through advanced settings.
​ The clone should mirror this split with a standard install UI for reviewed packages and an advanced developer or admin path for local bundle installation.
​ Team and Enterprise-style environments should also be able to distribute private extensions through managed channels.

Extension lifecycle contract
Each installed extension should have a lifecycle state and health model.

Required lifecycle states:

discovered

installed

configured

enabled

disabled

error

updating

removed

The extension manager should persist manifest metadata, package source, version, install date, trust level, config requirements, and last known health status.
 Extension crashes should not destabilize the rest of the app.
​

Configuration model
Public Adham Code docs show hierarchical settings at the user and project level and project-local preview configuration in .claude/launch.json.
 The clone should adopt a similarly layered but coherent settings model.

Recommended config scopes:

Global user settings, for account preferences and default behaviors.
​

Global local-only settings, for secrets or machine-specific preferences.
​

Project shared settings, for checked-in team defaults.
​

Project local settings, for developer-specific overrides.
​

Workspace session settings, for ephemeral session-specific values.
​

The clone should keep all scopes visible in the UI and avoid silently splitting related MCP configuration across multiple undiscoverable files.

Preview configuration
Anthropic’s Adham Code Desktop documentation says preview setup is automatically detected and stored in .claude/launch.json at the root of the selected folder.
​ The file supports JSON with comments, can be edited manually, and controls dev-server startup behavior such as command and port.
​ A clone should implement a preview config file with equivalent capabilities: working directory, start command, port, readiness detection, restart policy, and manual edit support.
​

Recommended preview schema
The preview configuration should include at least the following fields.
​

cwd

command

args

port

url

env

readyPattern

startupTimeoutMs

restartOnFailure

disabled

This schema keeps preview hosting explicit and editable while matching the public idea of project-specific preview configuration.
​

Settings schema
The settings system should define stable schemas for user, project, and extension configuration rather than storing arbitrary free-form blobs.
 At minimum, settings should cover theme, notifications, model defaults, permission defaults, tool visibility, preview behavior, workspace history, extension preferences, and logging level.
 Config validation errors should surface in the UI with file path and field-level feedback.
​

Permission model
The technical spec should define a formal permission matrix because the clone is expected to access files, run tools, host previews, and potentially control the user’s computer.
 Each action should be classified before execution and checked against policy, entitlement, and prior user consent.
 Permission decisions should be attributable to a user, workspace, extension, and task run.
​

Required permission classes:

Read local files

Write local files

Execute local commands

Reach external networks

Use stored credentials

Open browser sessions

Control screen and input

Install or update extensions

These classes should be visible to users and admins, not hidden in implementation details.

Entitlement checks
Before enabling features such as Cowork-style orchestration, scheduling, or operator capabilities, the clone should consult the identity and entitlement service.
 Public Adham help documentation shows that some features are both plan-gated and locally enabled through desktop settings.
 The technical spec should therefore require both server-side entitlement checks and local feature-toggle checks where appropriate.
​

File system integration
The clone should treat workspace selection as a scoped capability, not as blanket full-disk access.
 The file service should maintain explicit workspace roots, access history, generated output directories, and file-change metadata for task runs.
​ File writes should use temp staging and atomic replace where possible to reduce corruption risk during generated-output workflows.

Output objects
The clone should define two distinct durable output objects: Artifact and GeneratedFile.
 Artifact should represent preview-oriented or revisionable outputs, while GeneratedFile should represent durable filesystem outputs such as spreadsheets, presentations, documents, PDFs, or edited local source files.
 Both object types should support lineage links back to task runs and conversations.
​

Logging and audit
A clone intended for serious local automation should implement structured logs across orchestration, tool invocation, extension lifecycle, permission prompts, preview actions, and file writes.
 Audit records should include actor, time, workspace, target, action type, result, and policy source where applicable.
​ Enterprise or regulated deployments should be able to export or inspect these logs separately from general debug logs.

Failure handling
Each subsystem should fail independently and surface actionable state to the user.
 Tool failures should attach to the relevant task run, preview failures should not destroy artifact state, extension crashes should isolate to the extension host, and export failures should preserve the unsaved output object for retry.
 The system should prefer resumable workflows over full reset whenever possible.
​

Security constraints
Security design should assume that prompts, external content, and some tool outputs are untrusted.
 High-risk capability classes such as command execution, credentialed connectors, and screen control should always pass through explicit guardrails, even if a task appears user-initiated at the chat level.
 The clone should avoid hidden trust escalation paths between low-risk and high-risk tools.
​

Managed environment support
Anthropic’s engineering documentation shows that Team and Enterprise-style deployments can govern extensions through MDM, Group Policy, private directories, and blocklists.
​ The clone’s technical spec should therefore reserve hooks for admin policy injection, private extension feeds, central allowlists, and disabled-feature enforcement.
 These hooks should exist even if the first public release does not expose a complete admin console.
​

MVP technical minimum
The technical MVP should include desktop shell, sign-in, workspace folders, user and project settings, MCP runtime, basic permission prompts, preview config, artifact objects, generated-file export, and task-run persistence.
 It should omit or tightly restrict extension marketplace distribution, scheduled automation, and operator-style computer control until policy and logging systems are mature.
 This scope delivers a usable clone while avoiding the riskiest technical areas too early.

Recommended deliverables
The implementation repo should include the following technical outputs alongside code.

JSON schemas for settings, preview config, and extension manifests.

IPC contract definitions between UI, host, and worker services.

Permission matrix and trust-zone documentation.

Lifecycle diagrams for tasks, extensions, previews, and generated files.

Integration tests for MCP providers, extension install flow, preview startup, and file export.

These deliverables will make the clone easier to implement, audit, and evolve over time.