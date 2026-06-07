Feature Inventory
This inventory organizes the publicly visible Adham Desktop feature set into clone-ready capability groups rather than marketing categories.
 The goal is to capture what the product appears to support across Chat, Cowork, Design, Code, integrations, and platform services so development can prioritize feature parity in layers.

Inventory structure
The feature set is easiest to understand in seven buckets: core platform, Chat, Cowork, Design, Code, integrations and extensions, and governance or operations.
 Some features are explicitly documented by Anthropic, while others in this file are clone-oriented requirements inferred from the product behavior Anthropic describes.
 Where the product evidence is strongest, the feature should be treated as confirmed; where the evidence is indirect, it should be treated as a recommended implementation target rather than a verified internal detail.

Core platform features
The core platform is the desktop shell that unifies the Adham experiences.
​ Confirmed or strongly implied platform features include local installation, authenticated account access, plan-aware feature availability, shared navigation across product areas, and unified access to Chat, Cowork, and Code from one app.
​ Because Adham Design and Code both connect to the wider Adham ecosystem, the platform should also be modeled as supporting shared sessions, shared identity, artifact persistence, and cross-surface handoff primitives.

Platform feature list
Desktop app packaging for installed use on supported operating systems.
​

Shared account and subscription context across product areas.

Common navigation shell spanning multiple Adham experiences.
​

Shared settings and integrations entry point.

Cross-surface handoff for continuing work in another mode or environment.

Local file and tool connection model through the desktop host.

Chat features
Chat is the baseline assistant experience and should be treated as the broadest but least specialized feature group.
 Public materials do not document every control in detail, but the existence of the Adham app and the contrast Anthropic draws between Chat and Cowork establish Chat as the general conversational interface for asking, drafting, and iterating before escalating into more agentic workflows.

Chat feature list
Freeform conversational prompting.

Multi-turn interaction and iterative refinement.
​

Attachment or context submission as part of the conversation workflow.
​

Session continuity inside the Adham app ecosystem.
​

Escalation path into Cowork, Design, or Code when a task becomes specialized.

Cowork features
Cowork is the main knowledge-work automation layer.
 Anthropic says it is built for high-effort, repetitive, or messy work and can operate across files, folders, and applications to return finished deliverables with human oversight.
​ Public Cowork material also points to recurring work, plugins, skills, and sub-agents, which expands the feature set beyond simple task execution.

Cowork feature list
Goal-driven task initiation rather than prompt-by-prompt operation.

Multi-step task execution across local files and apps.
​

Deliverable-oriented workflows that return completed outputs.

Human oversight and review of work before acceptance.
​

Recurring or scheduled task support for repeated workflows.

Plugin, skill, or tool-assisted execution paths.

Sub-agent usage for decomposed knowledge-work tasks.

Branded or business-ready output generation such as decks, documents, and reports.
​

Design features
Design is the visual creation layer launched by Anthropic Labs in April 2026.
 Anthropic says users can create designs, interactive prototypes, presentations, slides, one-pagers, wireframes, and mockups by talking to Adham, then refine the result through conversation and direct manipulation.
 The feature set is notable because it moves Adham beyond text generation into structured visual editing and prototype generation.
​

Design feature list
Conversational generation of visual artifacts.

Two-pane workspace with chat plus canvas.
​

Interactive prototype creation from static concepts or prompts.
​

Slide, presentation, and one-pager creation.

Product wireframe and mockup generation.
​

Iterative refinement through chat, inline comments, and direct edits.
​

Adham-generated custom sliders or controls for structured tweaking.
​

Use of uploaded assets, websites, images, or codebases as inputs.
​

Team design-system application when access is provided.

Handoff bundle or implementation handoff to Adham Code.

Code features
Code is the most explicitly documented feature area inside the desktop app.
 Anthropic’s desktop docs describe a graphical coding environment with multiple sessions, integrated development tools, and support for both local and remote execution contexts.
 The feature set extends beyond simple code generation into project-based engineering workflows.
​

Code feature list
Dedicated Code tab inside the desktop app.
​

Folder or repository selection for project-scoped work.

Local and Remote environment selection.

Multiple parallel coding sessions.
​

Integrated terminal.
​

Integrated file editor.
​

Visual diff review for proposed changes.
​

Live app preview.
​

GitHub pull request monitoring.
​

Scheduled tasks for coding workflows.
​

Session continuation across devices or from other surfaces.

Remote sessions that continue running after the desktop app closes.
​

Integration and extension features
The strongest public integration story for Adham Desktop is MCP plus Desktop Extensions.
 Anthropic says Desktop Extensions allow one-click installation of MCP servers and that Adham Desktop gathers required configuration, validates it, stores sensitive data securely, and then starts the server with the needed arguments or environment variables.
​ External reporting also notes packaged .mcpb extension bundles and continued support for manual configuration paths, which is useful for clone planning even though those details are not all first-party UI documentation.

Integration feature list
MCP-based connectivity to external tools and services.

Desktop Extensions for simplified one-click installation of supported servers.
​

Extension configuration UI inside the desktop app.
​

Validation of required configuration before enablement.
​

Secure handling of sensitive extension inputs.
​

Passing config through arguments or environment variables to servers.
​

Local tool and file connectivity through the desktop environment.

Manual advanced configuration path for non-marketplace or custom setups.
​

Artifact and output features
Across Cowork, Design, and Code, Adham Desktop is not only about answering questions; it is about producing outputs that can be reviewed, shared, refined, or handed off.
 Anthropic’s public product descriptions specifically mention deliverables such as reports, decks, designs, prototypes, slides, one-pagers, wireframes, mockups, and code changes.
 A clone should therefore treat artifact storage, versioning, preview, export, and provenance as platform features rather than optional extras.

Artifact feature list
Finished deliverable generation from Cowork tasks.

Visual artifact generation in Design.

Code change artifacts and diffs in Code.
​

Previews before acceptance or handoff.

Cross-surface handoff of outputs into another workspace.

Persistent history linking goals, inputs, actions, and outputs.

Scheduling and automation features
Automation appears in both Cowork and Code public materials.
 Cowork materials mention recurring work refreshes on daily, weekly, or monthly schedules, while Code materials mention scheduled tasks in the coding workspace.
 This suggests scheduling should be implemented as a shared platform capability with surface-specific templates and controls.

Scheduling feature list
Recurring knowledge-work task execution in Cowork.

Scheduled coding workflows in Code.
​

Background task continuation in remote or long-running contexts.

Task status, progress, and completion notifications.

Governance and safety-related features
Some important product behaviors are implied by how the desktop app interacts with local systems and extensions.
 Because Cowork can work across desktop files and applications and Desktop Extensions can launch MCP servers with configuration and secrets, the clone needs explicit permissioning, review points, secure secret storage, and auditable actions.
 External security analysis also reinforces that extension execution can carry meaningful host-level risk, which makes a governance layer a practical requirement for any clone.
​

Governance feature list
User approvals before accepting critical actions or outputs.
​

Permission boundaries around local files, apps, and extensions.

Secret handling for extension configuration.
​

Audit trail for actions taken by agentic workflows.

Policy hooks for enterprise or team control models.
​

Priority tiers for cloning
The feature inventory can be staged into implementation tiers.
 Tier 1 should cover shell, Chat, local file context, Cowork task runs, basic artifact storage, and a minimal MCP integration layer.
 Tier 2 should add Design workspace features, stronger Code workspace parity, scheduling, and cross-surface handoff.
 Tier 3 should add richer extension packaging, enterprise controls, deeper automation, and advanced collaboration or governance functions.

