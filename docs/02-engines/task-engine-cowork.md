Task Engine and Cowork Loop
This document defines the task-orchestration model for a Adham Desktop clone inspired by Adham Cowork, including multi-step execution, user approvals, sub-agent coordination, scheduled tasks, and deliverable generation.
 Anthropic positions Cowork as an agentic desktop workflow rather than a simple chat interface, which means the task engine is the heart of the product.
 A successful clone should therefore be designed around a visible work loop, not around a hidden autonomous backend.

What the task engine does
Anthropic describes Cowork as a system where the user describes a task, Adham plans and executes it, and the user steers along the way.
​ The public help material also says Cowork brings Adham Code’s agentic capabilities to desktop knowledge work, including direct file access, sub-agent coordination, polished outputs, and project-based organization.
​ The clone task engine should combine these capabilities into one orchestration system that can plan, act, check for approvals, and produce final outputs.

Core loop
The safest and most legible product model is a four-stage work loop: understand, plan, execute, and deliver.
 In practice, this means the engine should first clarify the task, then present a plan, then run approved steps, and finally return outputs plus a change summary.
 Anthropic’s product language around steering and approval supports this visible-loop design rather than a fully opaque agent run.

Recommended state machine
A strong first implementation should make the task engine stateful and inspectable.
 The clone should model task states such as draft, clarifying, planned, awaiting-approval, running, paused, needs-input, completed, failed, and scheduled.
 This state machine gives the UI a stable contract for progress indicators, approvals, and resumption after interruptions.
​

Clarification phase
Anthropic’s scheduled-task help center says Adham asks follow-up questions and may present multiple-choice responses before finalizing a recurring task.
​ That implies the task engine should actively collect missing constraints rather than blindly executing the first prompt.
​ A clone should therefore support structured clarifications such as folder selection, output format, recurrence, review style, and risk tolerance before execution begins.

Planning phase
The task engine should produce an explicit execution plan before major actions, especially when local files or external tools are involved.
 Anthropic’s public Cowork workflows emphasize showing the plan before significant changes and letting the user steer the process.
 A good clone plan should include objectives, required tools, target locations, expected outputs, likely risks, and steps that require approval.

Execution phase
During execution, the engine should act as a supervised orchestrator rather than a monolithic black box.
 It should call tools, read and write approved files, coordinate sub-agents when useful, and checkpoint progress after meaningful milestones.
 The UI should continuously reflect what is happening now, what already ran, and what is waiting next.
​

User steering model
Anthropic explicitly frames Cowork as something the user steers while Adham works.
​ That means the clone should allow mid-run interventions such as “stop here,” “change output folder,” “skip this step,” “show me the draft first,” or “continue without asking again for this folder.”
 Steering should modify the active plan instead of forcing the user to restart the entire task from scratch.
​

Approval checkpoints
Public references to Cowork show a step-by-step approval model before significant actions, and scheduled tasks also require explicit confirmation at creation time.
 A clone should adopt three checkpoint classes: informational checkpoints, standard approval checkpoints, and high-risk approval checkpoints.
 High-risk checkpoints should cover destructive file operations, broad permission expansion, sensitive connectors, and recurring automation that can act without the user present.

Sub-agent coordination
Anthropic says Cowork can break complex work into smaller tasks and coordinate parallel workstreams.
 The clone should therefore support sub-agents as bounded workers assigned to specific subproblems such as research, document drafting, spreadsheet generation, folder inventory, or connector retrieval.
 Each sub-agent should have a scoped objective, restricted tools, and a structured output contract so the parent engine can safely merge results.

When to parallelize
Parallelism should be used selectively, not by default.
 The engine should parallelize independent work such as collecting data from several sources, analyzing multiple documents, or drafting separate report sections, but it should keep sequential control over write operations and approval-sensitive steps.
 This reduces race conditions and makes the user-facing timeline easier to understand.
​

Deliverables model
Anthropic highlights polished outputs such as Excel spreadsheets with working formulas, PowerPoint presentations, and formatted documents as a key Cowork capability.
​ The clone should treat deliverables as first-class artifacts with metadata, not just files written to disk.
 Each deliverable should track source task, output path, generation time, status, and whether it was previewed, revised, or exported.
​

Project context
Anthropic says projects group related tasks into workspaces with their own files, context, instructions, and memory.
​ The task engine should therefore resolve every task against a project context when one exists, including active roots, instructions, saved approvals, preferred output styles, and prior artifacts.
​
​ This allows the engine to act consistently across repeated tasks without re-asking the same setup questions every time.

Scheduled tasks
Anthropic’s help center says scheduled tasks can run on a recurring basis or on demand and deliver finished outputs like reports, briefings, and summaries every time.
​ Public descriptions also indicate the user can create them from a session or from a dedicated scheduled-tasks screen, choose cadence, and confirm creation explicitly.
 A clone should therefore model scheduled tasks as saved task templates plus runtime context, approvals, cadence, and output destinations.
​

Scheduled task lifecycle
A scheduled task should pass through creation, confirmation, active scheduling, run history, update, pause, and deletion states.
​ Each run should be treated as its own task instance linked back to the parent schedule, because public commentary indicates every scheduled run acts like a separate Cowork session with access to its files, tools, skills, and plugins.
 This structure makes logs, approvals, and debugging much easier to manage.
​

Stored approvals
Community descriptions of scheduled tasks mention stored approvals so recurring work can continue without repetitive prompts for every run.
​ A clone should support approval persistence, but only in a scoped and reviewable way.
​
​ Stored approvals should bind to a project, a task family, a root set, and a permission tier rather than acting as a global forever-allow toggle.
​
​

Rewriting and normalization
Some public walkthroughs note that Cowork may rewrite or normalize a scheduled prompt after learning what the task actually needs.
​ A clone should adopt a transparent version of this behavior by storing both the original user request and the normalized execution specification.
 The user should be able to compare and edit both forms so automation does not become mysterious over time.
​

Failure handling
The task engine must fail gracefully and visibly.
 If a connector breaks, a file disappears, permissions are insufficient, or a sub-agent returns conflicting results, the engine should pause, surface the issue, preserve partial progress, and ask for the smallest missing input needed to continue.
 Silent failure is unacceptable for a work product system.
​

Progress and observability
A clone should expose a structured task timeline rather than a stream of opaque assistant messages.
 The timeline should show clarifications, approvals, tool actions, file writes, sub-agent runs, generated artifacts, and final summaries.
 This timeline becomes the main trust surface for users who need to understand what the system actually did.

Recommended engine components
A production-grade clone task engine should include the following internal components.

Planner, which converts user intent into an execution graph.
​

Approval manager, which gates sensitive steps and stores scoped approvals.
​
​

Executor, which runs tool actions and manages retries.
​

Sub-agent coordinator, which dispatches parallel bounded jobs.

Artifact manager, which tracks outputs and revisions.
​

Scheduler, which launches recurring tasks and links each run to history.
​

Timeline logger, which records events for observability and debugging.
​

First implementation priority
The first implementation should support a visible plan, approval checkpoints, one active executor, file-safe outputs, and a structured completion summary.
 The second implementation should add sub-agents, scheduled tasks, stored approvals, and stronger project-memory linkage.
​ Only after those foundations are stable should the clone move toward more autonomous background execution and richer cross-app orchestration.