Files, Folders, and Permissions
This document defines the file-access and permission model for a Adham Desktop clone, with special focus on local files, folders, application boundaries, and user consent.
 Anthropic’s current Cowork positioning makes local file access central to the product, because Adham is designed to work on desktop files, folders, and applications rather than operate only as a chat surface.
 That makes the permission model a core product feature, not just a security afterthought.

Product expectation
Anthropic describes Cowork as a desktop system that can read, edit, create, organize, and return deliverables using local files and connected applications.
 In practice, users expect Adham Desktop to work directly on their computer rather than requiring constant manual upload and download steps.
 A clone must therefore treat local file handling as a first-class workflow with explicit boundaries, durable approvals, and visible activity logs.

Core permission principle
The user should grant access to specific folders or workspaces, not to the entire computer by default.
 Anthropic’s safety guidance explicitly recommends being selective about file access and even suggests using a dedicated working folder rather than granting broad access to sensitive locations.
​ A clone should adopt that same model as the default: narrow scope first, broader access only by deliberate user action.

Permission tiers
A practical clone should define at least four file permission tiers.
 These tiers create a clear UX and a predictable enforcement model for the runtime.
​

Tier	Meaning	Typical use
none	No local file access.
​	Chat-only sessions or connector-only tasks.
​
read	Read files and list folders, but no edits or creation.
Research, summarization, inventory, draft review.
​
write	Read, create, rename, and edit within approved roots.
Document updates, report generation, organization tasks.
​
destructive	Delete or bulk-move files within approved roots.
​	Cleanup, deduplication, archive operations, folder reorganization.
Deletion and bulk mutations should never be silently bundled into ordinary write access, because Anthropic’s own safety guidance calls out permanent deletion risk.
​

Workspace-root model
The safest clone design is a workspace-root model where every local action resolves against one or more approved root folders.
 Adham Code’s security model already demonstrates the value of a strong directory boundary by restricting writes to the started folder and its subfolders unless the user grants more permission.
​ A desktop clone should adopt a similar rule: all write and destructive operations stay inside explicitly approved roots unless the user expands scope in the UI.

Recommended root types
The clone should support three root styles so users can match the permission model to the task.

Project root, a dedicated working folder for a single task or initiative.

Multi-root workspace, a curated set of folders such as ~/Projects/ClientA plus ~/Downloads/ToSort.
​

One-time ad hoc root, a temporary folder grant for a single run or approval window.
​

This structure gives the user flexibility without forcing full-machine access for every task.

Allowed operations
Within approved roots, the host should distinguish operations rather than treating “file access” as one permission.
 The clone should separately evaluate listing directories, reading file contents, creating files, editing files, renaming files, moving files, and deleting files.
 This finer-grained model matters because organizing a folder, generating a spreadsheet, and wiping duplicates have very different risk levels even if all are “file tasks.”

Approval flow
Anthropic’s product copy says Cowork loops users in before significant actions, and its safety guidance urges caution before granting broad file authority.
 A clone should formalize this into a staged approval flow: select roots, review requested permissions, preview planned changes, then execute only after approval.
 For destructive or large-batch operations, the app should require a second explicit confirmation and show a rollback or backup recommendation where possible.

Preview-before-apply behavior
One of the best publicly described Cowork workflows is the “show me the plan before making changes” pattern for organizing a folder.
​ The clone should make this a native behavior, especially for rename, move, sort, deduplicate, and delete operations.
 The user should see a proposed operations table before execution, with counts, sample paths, naming conventions, and flagged conflicts.
​

Sensitive locations
The clone should treat certain locations as high risk even if technically accessible.
 Examples include password stores, browser profile folders, SSH directories, cloud-sync roots holding sensitive business data, financial document folders, and personal records.
​ These locations should trigger stronger warnings, elevated confirmation, or policy-level blocking in managed deployments.

Hidden files and system files
By default, the clone should not modify hidden files, OS metadata, or system directories unless the user explicitly enables advanced mode.
 Read access to such files may still be useful for diagnostics, but writes should be more tightly controlled because they can destabilize the user environment.
​ This distinction reduces accidental damage while keeping expert workflows possible.
​

File-type awareness
A clone should be aware that file operations vary by format and sensitivity.
 Structured office files, plain text, code, images, archives, and databases should not all be treated the same in previews or warning systems.
​ The app should show format-aware messaging such as “edits will overwrite workbook formulas” or “image metadata may be removed” when relevant.

Artifact and output locations
Anthropic says Cowork can generate polished outputs such as spreadsheets, presentations, and formatted documents, so the host must define where those outputs land on disk.
​ Community observations suggest output-location visibility and artifact accessibility can be confusing in desktop contexts if the storage path is unclear.
 A clone should therefore always show the destination folder before writing and provide quick-open controls after the task completes.

Local storage and project boundaries
Community reporting indicates some Cowork project state is local to the machine rather than cloud-synced, which has implications for folder references, memory, and portability.
​ A clone should make this boundary explicit by showing whether project files, task memory, and generated outputs are local-only, synced, or exportable.
​ This is especially important if users work across multiple machines or expect shared team access.
​

Application boundaries
Anthropic positions Cowork as working not only with files but also with applications and connected services.
 The clone should therefore separate file permissions from app-control permissions, because opening Chrome, reading Slack through a connector, and editing a local folder are distinct trust surfaces.
 Users should be able to approve a folder without implicitly approving general desktop control.

Audit logging
Every material file operation should produce a visible audit trail.
 At minimum, logs should capture who or what initiated the action, the approved root, the operation type, the target paths, timestamps, and whether the action was previewed, approved, completed, rolled back, or failed.
​ Audit logs are essential both for user trust and for enterprise oversight if the clone is deployed in managed environments.
​

Rollback strategy
The clone should support rollback for nontrivial bulk operations whenever technically feasible.
 Rename and move jobs should be reversible through an operation journal, and delete jobs should prefer trash or quarantine behavior over permanent deletion by default.
​ Permanent destructive actions should be rare and should clearly communicate that recovery may not be possible.
​

Enterprise policy controls
Security practitioners view Cowork-style systems as powerful local agents that can browse, manipulate files, and run recurring tasks on enterprise devices.
​ A clone aimed at serious organizational use should therefore include admin policies for allowed roots, blocked paths, maximum destructive batch size, secret-file detection, connector allowlists, and approval requirements for high-risk actions.
 These controls matter even more in critical-infrastructure or regulated environments where local desktops can reach sensitive operational documents and credentials.
​

Recommended enforcement rules
The runtime should enforce the following rules by default.

Reads are denied outside approved roots unless the user grants temporary expansion.

Writes are denied outside approved roots and parent directories.
​

Deletes use trash or quarantine when possible, not hard delete, unless the user explicitly requests permanent removal.
​

Bulk operations above a threshold require preview and explicit confirmation.

Hidden and system paths require advanced approval.
​

The active task should always display what roots and permission tier are currently in force.
​

Suggested UI surfaces
A strong desktop clone should expose permissions in multiple places, not bury them in one settings screen.
 The app should include a root-picker during task setup, a persistent session badge showing current access scope, a diff preview panel for pending mutations, and a post-run activity log linked to generated outputs.
 For enterprise users, an admin summary should show recent file actions and policy-triggered blocks.
​

First implementation priority
The first implementation should support approved roots, read and write separation, preview-before-apply, audit logs, and safe output selection.
 The second implementation should add trash-based rollback, high-risk path detection, policy controls, and richer application-boundary separation.
 Only after these controls are stable should the clone expand into more autonomous or background file workflows such as large scheduled cleanup runs.

