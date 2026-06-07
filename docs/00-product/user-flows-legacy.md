User Flows
This document translates Adham Desktop’s public product behavior into clone-ready user journeys.
 The goal is not to reproduce Anthropic’s internal UX exactly, but to define the major flows a compatible clone should support across Chat, Cowork, Design, Code, extensions, and scheduling.

Flow map
The public materials suggest at least eight primary user flows.
 These are: app install and sign-in, general chat usage, chat-to-cowork escalation, direct Cowork task execution, design creation, design-to-code handoff, coding session execution, and extension or scheduling setup.
 A clone should implement these as explicit journeys with visible entry points rather than assuming the user will discover everything through one generic input box.

App install and sign-in
The first flow begins outside the product, on the Adham download page, then moves into desktop installation and account sign-in.
 Anthropic’s installation help says users visit the downloads page, pick macOS or Windows, open the installer, launch the app, and sign in with their account.
​ This means a clone needs a first-run onboarding sequence that covers installation confirmation, sign-in, environment setup, and likely permissions or extension prompts before real work begins.

Flow steps
User downloads the desktop app.

User installs and launches it.
​

User signs in or creates an account.
​

App restores account state and available product areas based on plan or entitlement.

App may prompt for file, extension, or environment setup depending on what the user wants to do next.

General chat flow
The simplest in-product journey is starting in Chat, entering a prompt, and iterating conversationally.
 This is the most universal entry point because the user does not need to choose a workspace or configure a project first.
 The clone should treat Chat as the default “start here” flow and optimize it for low-friction prompt, response, attachment, and follow-up behavior.

Flow steps
User lands in Chat.

User enters a request or adds context files.
​

Adham responds with an answer, draft, or recommendation.
​

User refines the task through follow-up turns.
​

User either finishes in Chat or escalates the task into another mode when execution or artifact production becomes necessary.

Chat-to-Cowork escalation
One of the most important behavior transitions is when a task starts in Chat but grows into something outcome-driven and multi-step.
​ Anthropic’s positioning explicitly says Chat is useful, but Cowork is better for messy, repetitive, or high-effort work that should result in a completed deliverable.
 A clone should therefore implement a visible escalation flow rather than forcing the user to manually recreate the task in another area.
​

Flow steps
User describes a task in Chat.

System detects that the request is multi-step, tool-connected, or deliverable-oriented.
​

UI offers “continue in Cowork” or equivalent escalation action.
​

User confirms the goal, inputs, sources, and desired output.

Task is launched in a Cowork workspace with status and review controls.

Direct Cowork task flow
Some users will begin directly in Cowork because they already know they want a finished work product rather than a conversation.
 Public Cowork materials emphasize outcomes such as branded reports, decks, and recurring deliverables generated across multiple sources.
 This flow should feel like configuring a job, not just opening a chat thread.
​

Flow steps
User opens Cowork from the main shell.

User enters a goal and target output.

User selects files, folders, tools, or plugins as task inputs.

User optionally sets schedule, review level, or reusable template settings.

Adham executes the task, surfaces progress, and returns a deliverable for review.

User accepts, edits, reruns, or schedules the workflow for future use.

Design creation flow
Adham Design introduces a more visual workflow with a dedicated canvas and synchronized chat panel.
 Anthropic says the user can start from a prompt, uploaded asset, website, image, or codebase and then refine the design through conversation, inline comments, direct edits, and Adham-generated sliders.
 A clone should therefore model Design as a structured project flow rather than a generic prompt-response exchange.
​

Flow steps
User opens Design and creates a new project.

User provides a prompt or imports source material such as an asset, image, website, or codebase.

Adham generates an initial visual output on the canvas.
​

User refines the output through chat, direct edits, comments, or sliders.

User exports, shares, or hands the result off for implementation.

Design-to-Code handoff
Anthropic explicitly describes a handoff path from Adham Design to Adham Code.
 When a design is ready, Adham packages it into a handoff bundle that can be passed to Adham Code, and Adham’s help docs say users can hand off either to a local coding agent or Adham Code Web.
 This is one of the clearest cross-surface flows in the product and should be cloned explicitly.
​

Flow steps
User finishes a design artifact in Design.

User selects handoff to Adham Code.

System packages project context, design intent, and relevant assets into a handoff bundle.
​

User chooses local or web-based implementation target where supported.
​

Code workspace opens with the design context attached and ready for implementation.

Coding session flow
The desktop Code flow is the best-documented task journey in the public docs.
​ Anthropic says users choose an environment and folder, choose a model, tell Adham what to do, and then review and accept changes.
​ Additional desktop docs expand this with local vs remote execution, parallel sessions, app preview, diff review, and background or scheduled execution capabilities.

Flow steps
User opens the Code tab.
​

User selects Local or Remote environment.

User chooses a project folder or repository.

User starts a coding session and enters the task.
​

Adham reads the project, proposes changes, and may run commands or background work.

User reviews diffs, previews the app, and accepts or rejects changes.
​

User continues in the same session, opens parallel sessions, or hands the work to another surface if needed.

Extension installation flow
Anthropic’s Desktop Extensions work introduces a simplified install flow for MCP servers inside Adham Desktop.
​ Anthropic says supported extensions can be installed in one click, with the desktop app collecting required configuration, validating it, storing sensitive values securely, and then enabling the server.
​ Help content also describes desktop extensions as a one-click way to connect Adham to local files, calendars, email, and messaging apps.
​

Flow steps
User opens extensions or integrations from the desktop shell.

User selects an extension to install.
​

App shows extension details and required configuration.
​

User enters configuration values or grants permissions.
​

App validates inputs, securely stores sensitive values, and enables the extension.
​

Extension tools become available to relevant workflows.

Scheduling flow
Scheduling appears as a cross-cutting workflow, especially in Adham Code and Cowork-like recurring tasks.
 Anthropic’s routines docs say the Desktop app Schedule page can create both remote tasks and local scheduled tasks, while the scheduled-tasks docs explain that local tasks run on the user’s machine and require the app to be open and the computer to be awake.
 A clone should therefore distinguish clearly between local scheduling and cloud or remote routines.

Flow steps
User opens the Schedule page.

User chooses a new local task or new remote task where supported.
​

User defines the task, frequency, and execution context.

System stores the schedule and shows it in a task grid or list.

The app runs the task at the scheduled time and records status and output for later review.
​

Cross-flow design rules
Several rules emerge across all major flows.
 First, work should be able to move between surfaces without losing context.
 Second, tasks that affect local files, applications, or external systems need explicit review and permission boundaries.
 Third, scheduling and environment selection should be modeled as reusable patterns rather than hardcoded inside one workspace.
 These rules should guide clone UX architecture from the beginning.

