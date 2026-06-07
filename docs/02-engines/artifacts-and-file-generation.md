Artifacts and File Generation
This document defines how a Adham Desktop clone should handle artifacts, generated files, previews, revisions, and export flows.
 Public Adham and Cowork materials show two related output models: in-app artifacts for interactive previews and real downloadable files such as .xlsx, .docx, .pptx, and .pdf for production work.
 A clone should support both models because they solve different parts of the workflow.

Why artifacts matter
Artifacts make Adham outputs inspectable, interactive, and easier to refine before or alongside final file generation.
​
​ Real files matter because users ultimately need editable deliverables they can open in office tools, send to colleagues, and store in project folders.
 The clone should therefore treat artifacts as the live workspace for iteration and generated files as the durable outputs of that workspace.

Two output classes
The clone should expose two explicit output classes.

Output class	Purpose	Examples
Artifact	Interactive or preview-oriented output inside the app.
​
​	Code preview, HTML app, structured document preview, chart, slide outline.
Generated file	Durable export or directly created file saved to disk.
.xlsx, .pptx, .docx, .pdf, edited local files.
This distinction keeps the product understandable and avoids forcing every result into either chat text or direct filesystem writes.

Real file creation
Anthropic says Adham can create and edit spreadsheets, documents, PowerPoint decks, and PDFs directly in Adham and the desktop app.
​ The Cowork help center similarly highlights professional outputs such as Excel spreadsheets with working formulas, presentations, and formatted documents.
​ A clone should therefore support true file generation, not just HTML or SVG mockups pretending to be office documents.

Artifact preview role
Artifacts should function as the inspection and refinement layer before, during, or after file creation.
​
​ For example, the clone might show a draft report artifact before writing a .docx, a slide-outline artifact before producing a .pptx, or a chart artifact before embedding it in an .xlsx or .pdf output.
 This preview role is especially useful when the task still needs steering or approval.
​

Revision loop
The clone should support a revision loop in which the user can inspect an artifact or file preview, ask for changes, and regenerate either the preview or the final file.
 Public Cowork presentation workflows emphasize that users can steer the build mid-task and make edits after generation.
​
​ Revisions should be attached to the same task and artifact history so users do not lose context across iterations.
​

Format-aware generation
Generated outputs should be format-aware rather than passed through one generic exporter.
​ Spreadsheet generation should support formulas, formatting, tabs, and charts; presentation generation should support structure, layouts, notes, and visual themes; document generation should support headings, tables, and polished formatting.
 The clone should maintain dedicated generation pipelines for major formats instead of treating them as plain text blobs with file extensions.
​
​

Artifact metadata
Every artifact should carry metadata so it can be managed like a real product object.
 At minimum, the clone should track artifact type, source task, originating prompt, generation time, linked files, revision number, preview status, and whether the artifact is ready for export or still provisional.
​ This metadata also makes it easier to reconnect previews and saved files later in a project timeline.

Generated file metadata
Generated files should also be tracked as first-class outputs.
 The clone should store file path, format, source artifact if any, generation time, project, revision lineage, and write status such as previewed, saved, opened, exported, or failed.
 Users should be able to trace a finished .pptx or .xlsx back to the task and preview that produced it.
​

Save and destination flow
Public Cowork guides emphasize working in a folder and letting Cowork save outputs directly to the filesystem.
​ The clone should therefore always make the destination explicit before file generation begins and confirm where outputs will be written.
 After generation, the UI should offer open, reveal-in-folder, rename, duplicate, and export actions without forcing the user to hunt for the file manually.

Cross-format workflows
Anthropic explicitly describes cross-format work such as turning a PDF report into PowerPoint slides or meeting notes into a formatted document.
​ Public guides also describe using uploaded source material and brand references to produce final decks and documents.
 A clone should therefore support artifact-to-file and file-to-file transformations as standard workflows rather than special cases.

Brand and style control
Public Cowork walkthroughs note that style guides, reference decks, brand colors, fonts, and project instructions can shape generated outputs.
​
 The clone should allow projects or tasks to specify house style for documents, slides, spreadsheets, and artifacts through structured settings or reusable style files.
​
​ This matters because users care about whether outputs are immediately usable, not just technically complete.
​

Built-in skills and format selection
Public Cowork coverage says the product can automatically use built-in skills for Excel, PowerPoint, Word, and PDFs depending on the requested deliverable.
​ A clone should adopt a similar routing layer so the task engine can select the right generation pipeline and preview mode automatically.
​
​ Users should still be able to override the chosen format when they want, for example, a quick preview artifact instead of a final .pptx.
​

Preview versus production outputs
A practical clone should let the user choose whether the current goal is a quick artifact, a production file, or both.
 Quick artifacts are useful for brainstorming, prototyping, and layout review, while production files are for delivery and downstream editing.
​
​ The UI should make that difference obvious so users do not mistake a preview for a final deliverable.
​

Versioning and lineage
Every revision should create a clear lineage between artifacts and generated files.
 If a user edits a slide deck request three times, the clone should show Version 1 preview, Version 2 preview, and final saved .pptx as related outputs rather than disconnected files.
​ This lineage is important for trust, rollback, and collaboration.
​

Failure and partial output handling
If generation fails, the clone should preserve any usable preview or partial output instead of discarding everything.
 For example, if a slide deck export fails but the slide structure artifact is valid, the user should be able to inspect that artifact, adjust the request, and retry export.
 This is much better than forcing the user to start over from the raw prompt.
​

Recommended UI surfaces
A strong clone should expose artifacts and files in several connected views.

An artifact panel for live previews and interactive outputs.
​
​

A deliverables list inside each task or project, showing saved files and statuses.

A revision history view, linking previews to final files.
​

Quick actions such as open, export, duplicate, revise, and save-as.

These surfaces turn output management into a coherent workflow instead of a pile of attachments.

First implementation priority
The first implementation should support in-app artifacts, true file generation for the most important office formats, explicit save destinations, and a revision loop between preview and export.
 The second implementation should add richer cross-format conversion, style inheritance, output lineage, and project-level artifact libraries.
 Only after those basics are solid should the clone move toward more advanced artifact behaviors such as micro-app execution or deeply interactive embedded tools.