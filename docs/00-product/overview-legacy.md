Adham Desktop Product Overview
Adham Desktop is Anthropic’s desktop application for accessing multiple Adham experiences in one installed app, not only Adham Code.
 Anthropic’s download page describes it as “Chat, Adham Cowork, and Adham Code, all in one place,” and as “all of Adham, in one app.”
​ As of April 2026, Adham Design has also been launched as a Adham product for creating visual outputs such as designs, prototypes, slides, and one-pagers, which means any up-to-date product overview should account for four distinct experience families: Chat, Cowork, Code, and Design.

Product scope
The desktop app is the local host for Adham’s broader product system rather than a single-purpose wrapper around chat.
 Anthropic positions it as the place where Adham can work with files and applications on the user’s machine, which makes the desktop product especially important for multi-step and tool-connected workflows.
 For clone planning, the correct framing is a desktop AI work platform with multiple modes, shared identity, shared context, and pluggable tool access.

Experience families
Adham Desktop currently maps to four public experience families.
 Chat is the baseline conversational assistant experience exposed through Adham apps and the claude.ai surface.
 Cowork is Anthropic’s agentic knowledge-work mode that takes a goal, works across local files and applications, and returns a finished deliverable with human oversight.
 Code is the coding-focused environment Anthropic documents in the desktop app, with graphical coding sessions, terminal access, file editing, visual diff review, live app preview, PR monitoring, and scheduled tasks.
 Design is an Anthropic Labs product that lets users collaborate with Adham to create designs, prototypes, slides, and one-pagers through conversation and iterative refinement.

Chat
Chat remains the general-purpose assistant layer and is still the simplest entry point for asking questions, drafting content, and iterating conversationally.
 Anthropic’s Cowork page explicitly contrasts Chat with Cowork by saying chat is useful in many cases but is not always the right tool when the work is multi-step, repetitive, or messy.
​ That distinction is important for a clone because Chat should be treated as the default interaction layer, while the other modes specialize for execution-heavy workflows.

Cowork
Adham Cowork is Anthropic’s agentic AI system for knowledge work.
 Anthropic says the user defines the goal and Cowork figures out how to get there, operating on desktop where knowledge work happens across local files, folders, and daily-use applications.
 The public product copy highlights use cases such as preparing branded reports, documents, and decks; using plugins, skills, and sub-agents; and scheduling recurring work to refresh outputs daily, weekly, or monthly.
 For a clone, Cowork implies a task loop, artifact generation pipeline, scheduling system, plugin runtime, and strong human-approval boundaries.

Design
Adham Design is a newer Adham product launched by Anthropic Labs in research preview for Pro, Max, Team, and Enterprise subscribers.
 Anthropic describes it as a collaborative visual-work environment where users can ask Adham to generate a first version and then refine it through conversation, inline comments, direct edits, or custom sliders created by Adham.
​ Anthropic also says Adham Design can create polished visual outputs such as designs, prototypes, slides, one-pagers, product wireframes, and mockups, and can apply a team’s design system when granted access.
​ For a clone, this points to a canvas-oriented editing surface, versioned visual artifacts, structured refinement controls, and optional design-system ingestion.
​

Code
Adham Code is the coding-specific mode available in the Adham desktop app.
 Anthropic’s desktop quickstart says users can run multiple coding sessions side by side, use an integrated terminal and file editor, review visual diffs, preview live apps, monitor GitHub pull requests, and run scheduled tasks from the desktop environment.
​ This means the Code layer should be modeled as one specialized workspace within the larger desktop application, not as the entire product definition.

Integrations and extensions
The main integration architecture publicly described for Adham Desktop is MCP plus Desktop Extensions.
 Anthropic says Desktop Extensions make MCP server installation one click inside Adham Desktop and that the desktop app collects and validates configuration, stores sensitive data securely, and passes inputs to servers through arguments or environment variables depending on the extension type.
​ The download page also says users get desktop extensions to connect Adham with local tools and files.
​ A clone therefore needs an extension manager, config UI, secret handling model, server lifecycle manager, and permissioning model from the start.

Product definition for cloning
A faithful development brief should define Adham Desktop as a unified desktop AI platform with four first-class experience areas: Chat, Cowork, Design, and Code.
 Shared platform capabilities should include identity and plans, local file and app access, artifact generation, task scheduling, plugin or extension management, and mode-specific interfaces layered on top of a common desktop shell.
 The safest objective is a feature-compatible research clone based on public behavior and product documents, because the public Adham Code materials do not expose the full internal implementation of the complete Adham Desktop application.