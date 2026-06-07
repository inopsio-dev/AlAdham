Supported Surfaces
Adham Desktop should be understood as a host application that exposes multiple user-facing surfaces rather than a single monolithic interface.
 Public documentation and product pages indicate at least four meaningful surface categories relevant to a clone: the desktop shell itself, the Chat surface, the Code surface, and the Design surface, with Cowork operating as an execution-oriented surface or mode within the desktop experience.

Desktop shell
The outermost surface is the installed Adham application for macOS and Windows.
​ Anthropic’s download page presents the app as the place where Chat, Adham Cowork, and Adham Code live together, which implies a shared desktop shell with common navigation, authentication, and account state.
​ For cloning, this shell should be treated as the root container that owns window layout, global navigation, account/session state, settings, updates, notifications, and access to extensions.

Shell responsibilities
The desktop shell should provide the following shared UI and system responsibilities.
 It should expose top-level navigation between product areas, keep the current user authenticated, manage plan-aware feature availability, and provide a consistent path to settings and integrations.
 It should also host local file permissions, secrets/config management for extensions, and cross-surface handoff actions when a task moves from one workflow type to another.

Chat surface
The Chat surface is the general-purpose conversational workspace.
 This is the lowest-friction surface because users can begin with freeform prompting, attachments, and iterative messaging without first choosing a technical environment or visual project type.
 For a clone, Chat should be the default landing surface unless the user explicitly opens another area or the product routes the task into Cowork, Design, or Code based on intent.

Chat interface expectations
The public app positioning implies a familiar assistant layout with threaded conversation, message composer, attachment support, and continuity across sessions.
 Even though Anthropic’s public desktop download page is high level, Chat must logically support handing work into more specialized surfaces when the output target changes from “answer me” to “do this,” “design this,” or “build this.”
 A clone should therefore expose persistent conversations plus action affordances such as continue in Cowork, open in Design, or hand off to Code.

Cowork surface
Cowork is best modeled as an execution-oriented workspace for goal-driven knowledge work.
 Anthropic says Cowork runs on desktop because that is where knowledge work happens and that it can work across files, folders, and applications to produce a finished deliverable with human oversight.
​ The public product framing suggests Cowork may feel less like a pure chat tab and more like a task workspace with status, progress, outputs, and automation controls.

Cowork workspace expectations
A Cowork surface for cloning should likely include a goal brief, input sources, tool/plugin access, execution status, checkpoints for approval, and a deliverables panel.
 Because public Cowork materials mention recurring work, plugins, skills, and sub-agents, the UI should also expose scheduling, reusable workflows, and task templates.
 This surface should prioritize traceability and operator control rather than only freeform conversation.
​

Code surface
The Code surface is the most explicitly documented desktop workspace today.
 Anthropic’s desktop quickstart and full desktop docs show a dedicated Code tab where users choose an environment, select a folder or repository, and start a coding session.
 The interface supports multiple parallel sessions, an integrated terminal and file editor, visual diff review, live app preview, and continuation into other surfaces.

Code layout model
The Code workspace should be treated as a project-centered IDE-like surface inside the Adham shell.
 At minimum, it needs environment selection, project or repository selection, a session pane, an editor/terminal region, and review controls for proposed changes.
 Anthropic also documents a “Continue in” menu for moving sessions to web or other surfaces, which confirms that Code is connected to a broader multi-surface ecosystem rather than operating as an isolated feature.
​

Design surface
Adham Design has a more clearly dual-pane structure than the other surfaces.
 Anthropic’s help documentation says Design has two main areas: a chat interface on the left and a canvas on the right.
​ Anthropic’s product announcement adds that users refine designs through conversation, inline comments, direct edits, and Adham-generated custom sliders, which makes Design a hybrid between an editor and an assistant conversation surface.
​

Design layout model
A clone should model Design as a project workspace with at least two synchronized panels: prompt/chat context and visual canvas output.
 The surface should support project creation, asset/context ingestion, iterative comments, direct manipulation of visual output, and export or sharing flows for finished work.
 Since Anthropic says Design can hand work off to Adham Code, this surface should also include a structured handoff action to implementation workflows.
​

Local and remote execution contexts
The public desktop documentation for Adham Code distinguishes between Local and Remote environments, which is one of the clearest examples of context switching inside the app.
 In Local mode, Adham works directly on the user’s machine and files.
​ In Remote mode, sessions run on Anthropic infrastructure and can continue even if the desktop app is closed.
​ Anthropic also documents remote-control and SSH-style workflows, which suggests the broader desktop product should be designed around explicit environment contexts rather than assuming everything runs locally in one process.

Environment selector
For cloning, the shell should expose environment selection as a reusable concept, not just a Code-specific edge case.
 Different surfaces may eventually need to target local files, hosted workers, or remote machines depending on the task.
 A common environment model also makes permissions, execution status, and auditability easier to unify across Chat, Cowork, Design, and Code.

Cross-surface navigation
The surfaced product materials strongly imply that Adham Desktop is designed for movement between surfaces.
 Design can hand off to Code for implementation, and Code supports continuing sessions into another surface or onto the web.
 The desktop shell should therefore support durable object handoffs such as conversation context, selected files, generated artifacts, task summaries, and execution history when the user switches modes.

Minimum clone map
A practical clone should explicitly define the following surfaces in its first architecture pass.
 There should be a root desktop shell, a Chat surface, a Cowork task surface, a Code workspace, a Design workspace, and a shared settings/integrations surface.
 This surface map is a better design basis than treating Adham Desktop as a single chat page with optional tools, because the public product already spans conversation, execution, visual creation, and software work in distinct yet connected interfaces.