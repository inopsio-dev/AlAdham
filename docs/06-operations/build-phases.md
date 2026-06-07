Build Phases
This document turns the clone architecture into a staged delivery plan that a development team can execute without trying to ship the entire Adham Desktop surface at once.
 Public product evidence shows a broad desktop capability set, but it also shows that many features arrived incrementally across previews, plan-gated rollouts, and later desktop redesigns.
 The safest clone strategy is therefore phased delivery with hard scope boundaries at each step.

Planning principles
The build plan should follow five rules.

Ship a useful desktop shell early, not a paper architecture.
​

Introduce risky capabilities only after permissions and policy exist.

Keep previews, artifacts, and saved files separate from the beginning.

Treat MCP and extension governance as infrastructure, not optional polish.

Add automation only after interactive workflows are reliable.

These rules align with the public evolution of Adham Desktop from assistant shell toward a governed automation platform.

Phase map
Phase	Goal	Main outcome
Phase 0	Foundation and repo setup	Working monorepo, desktop shell skeleton, core shared types, settings base.
​
Phase 1	Core desktop assistant	Chat, projects, workspace folders, session management, basic file visibility.
Phase 2	MCP and tool runtime	Manual MCP config, tool invocation, trust prompts, provider status views.
Phase 3	Preview and artifacts	Live preview pane, artifact objects, revision loop, saved output lineage.
Phase 4	Cowork-style orchestration	Multi-step task runs, plan approval, richer tool chaining, task state tracking.
Phase 5	Packaged extensions and governance	Extension install flow, package validation, org policies, admin controls.
Phase 6	Scheduling and bounded automation	Scheduled tasks, run history, revalidation, guarded recurring jobs.
Phase 7	Advanced operator features	Carefully bounded computer use, stronger audit logs, enterprise controls.
This phase map keeps the MVP practical while leaving a clear route to parity with the broader public product direction.

Phase 0
Phase 0 should establish the engineering foundation before feature work begins.
 The team should create the repo layout, desktop shell skeleton, IPC contracts, shared data models, settings schema, logging framework, and environment configuration strategy.
 This phase should also define the canonical config approach so the clone avoids the fragmented tool configuration problems seen in community issue reporting around MCP surfaces.
​

Exit criteria
Desktop app boots on macOS and Windows dev environments.

Shared domain models exist for sessions, workspaces, tasks, permissions, artifacts, and generated files.

Settings and config read and write through one canonical path.
​

Logging and crash reporting are in place for local development.
​

Phase 1
Phase 1 should deliver a real desktop assistant product, even if it is still limited.
 The app should support sign-in, session restore, sidebar navigation, conversation history, project or workspace selection, and scoped local folder access.
 Users should be able to chat, attach files, browse selected folders, and understand where task context lives.

Exit criteria
User can sign in and out reliably.

User can choose a workspace folder and see scoped files.

Chat sessions persist with history and reopen correctly.
​

Basic settings, account view, and workspace state are visible in the UI.
​

Phase 2
Phase 2 should introduce a working tool runtime built around MCP.
 This includes manual MCP server registration, lifecycle management, health checks, tool discovery, invocation logs, and runtime permission prompts for higher-risk providers.
 The UI should show available providers, current trust status, and failures clearly so users can debug tool access without guessing.

Exit criteria
User can add and remove MCP servers from one canonical config surface.

The runtime manager can start, stop, and inspect configured providers.
​

Tool invocations are logged per task with basic error handling.
​

Permission prompts exist for filesystem write, external network, and code execution classes.

Phase 3
Phase 3 should create the clone’s preview and artifact backbone.
 Public Adham Code Desktop docs show that preview is a first-class desktop surface, not just an afterthought, and Anthropic’s release notes show that artifacts are lifecycle objects of their own.
 This phase should therefore add preview panes, artifact objects, revision history, file export flow, and linkage between previews and saved files.

Exit criteria
Coding previews can open for HTML files or local app servers.
​

Artifact objects can be created, versioned, and reopened.
​

Generated files can be saved to the selected workspace with lineage back to the source task.
​

The UI clearly distinguishes preview output from durable saved files.

Phase 4
Phase 4 should deliver the first real Cowork-style orchestration experience.
 The orchestration engine should be able to keep task state, propose a plan, wait for approval where required, run several steps across tools and files, and summarize what happened in a way the user can inspect.
 This phase is where the clone becomes more than a chat UI with manual tool buttons.

Exit criteria
Each task creates a persistent TaskRun with states such as pending, running, waiting-for-approval, completed, and failed.

The user can review and approve a multi-step plan before execution for guarded workflows.
​

Multi-step tasks can call tools, create artifacts, and save files within one run.

Output history shows which tools were used and what files changed.

Phase 5
Phase 5 should add packaged extensions and organizational governance.
 Anthropic’s extension model and admin controls make it clear that installable local capability bundles are a central desktop usability layer and a central governance surface.
 This phase should add package install and uninstall, manifest validation, trust review, update handling, extension-level permissions, allowlists, blocklists, and private extension directories for managed environments.
​

Exit criteria
User can install and remove packaged extensions through the UI.

Extension metadata, trust level, and version are visible.
​

Organization policy can allow, deny, or restrict public and private extensions.

Extension failures do not crash the rest of the tool runtime.
​

Phase 6
Phase 6 should add scheduling and bounded automation.
 Public release notes and task guides show scheduled tasks as a major product step, but they also imply that timing, permissions, workspace selection, and run isolation matter to reliability.
 The clone should therefore implement scheduling as its own subsystem with run history, approval policies, and clear task ownership rather than as hidden timers attached to old chat threads.

Exit criteria
User can create recurring and on-demand scheduled tasks from the UI.

Scheduled jobs store working folder, permissions, model choice, and task definition.
​

Each run appears in a dedicated scheduled-history view with status and outputs.

High-risk actions revalidate permissions before execution when needed.

Phase 7
Phase 7 should add carefully bounded operator features such as computer use, plus stronger audit and enterprise controls.
 Official documentation makes clear that computer use changes the trust profile of the desktop app because the system can click, type, navigate apps, and open local files.
​ This phase should therefore only ship after permissioning, trust zones, and runtime auditability are mature.

Exit criteria
Computer use requires explicit enablement and OS permission checks.
​

All operator actions are logged with timestamps, target surfaces, and user-visible status.

Enterprise admins can restrict or disable operator features and sensitive extensions.

The user can pause, stop, or override an active operator workflow safely.
​

Cross-phase infrastructure
Some work should continue across all phases rather than being treated as one-off tasks.

Security review, especially around tool chaining, local execution, and extension trust.

Audit and telemetry design, especially for enterprise readiness.

Config coherence, so desktop, orchestration, tools, and previews do not drift into incompatible settings layers.

Performance work, because previews, tools, and long-running tasks can create desktop instability if supervision is weak.
​

These cross-phase tracks prevent late-stage rewrites.

MVP definition
The recommended MVP should end after Phase 4.
 At that point, the clone would already provide a credible desktop assistant with projects, scoped folders, MCP tools, visible permissions, previews, artifacts, file export, and first-generation Cowork-style orchestration.
 That is enough to be genuinely useful without yet taking on the full complexity of packaged extension governance or autonomous recurring runs.

V2 definition
The recommended V2 should include Phases 5 and 6, with Phase 7 treated as conditional on security maturity and intended user profile.
 This means V2 would add packaged extensions, admin governance, scheduled tasks, and stronger policy layers before attempting full operator-style automation.
 That sequencing reflects both the public product trajectory and the risk profile surfaced by security research.

Team sequencing
A practical team can split the work into four concurrent streams after Phase 0.

Desktop and UI, responsible for shell, navigation, settings, preview panes, and workspace views.
​

Runtime and tools, responsible for orchestration, MCP, extension lifecycle, and supervision.

Output systems, responsible for artifacts, file generation, save flows, and lineage.

Identity, policy, and governance, responsible for auth, entitlements, permissions, admin rules, and audit foundations.

This stream-based setup lets the clone mature faster without collapsing all complexity into one engineering thread.

Recommended milestone order
The practical milestone order should be: foundation, core desktop assistant, MCP runtime, preview and artifacts, orchestration MVP, extension governance, scheduling, then operator features.
 That order matches both dependency logic and public product evolution, because automation and computer control only make sense after trust, outputs, and workspace context are already stable.
 Following this order will give the clone the best chance of becoming usable early without becoming unsafe later.