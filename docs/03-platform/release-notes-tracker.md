Release Notes Tracker
This document tracks publicly surfaced Adham Desktop and Cowork milestones that matter for a clone roadmap.
 It is not a complete product changelog, but a structured timeline of features that affect architecture, permissions, output handling, and admin controls.
 The goal is to separate long-lived product behavior from newer capabilities that may still be evolving.

Why a tracker is needed
Anthropic’s desktop-related capabilities are expanding quickly across Cowork, Adham Code Desktop, extensions, computer use, files, tasks, and admin controls.
 A clone project needs a dated tracker so the team can tell which behaviors are foundational, which are newly added, and which may need to be treated as optional modules in an initial build.
 Without this timeline, it is easy to overbuild around features that appeared only recently.
​

Timeline summary
Date	Milestone	Why it matters
Jan 2026	Adham Cowork launched, initially surfacing as a new desktop-oriented agentic workflow.
​	Establishes Cowork as a distinct product mode rather than standard chat.
​
Jan 2026	Cowork expanded beyond its initial launch audience to additional paid users.
Suggests entitlement growth after launch and supports a gated rollout model.
Jan 2026	Plugins/community ecosystem reporting began highlighting packaged domain workflows around Cowork.
​	Indicates an emerging layered customization system around skills, tools, and packaged capabilities.
​
Feb 2026	Desktop Extensions drew attention as packaged MCP-based add-ons distributed through Anthropic’s extension flow.
Confirms extension packaging and admin-governance concerns matter to clone design.
Mar 2026	Computer use surfaced in Cowork and Adham Code Desktop, with explicit enablement and permission handling.
Makes permissioning, desktop control, and safety prompts first-class product concerns.
Apr 2026	Cowork reached general availability on macOS and Windows in Adham Desktop.
​	Signals that Cowork should now be treated as a stable top-level desktop capability.
​
Apr 2026	Scheduled tasks, Customize, and grouped skills/plugins/connectors were surfaced in desktop release reporting.
​	Shows the product moving from simple chat into repeatable automation and packaged workflows.
​
Apr 2026	Adham Design and stronger file-generation/output workflows appeared alongside desktop updates.
Reinforces artifacts and deliverables as core clone requirements.
Foundational capability set
By April 2026, the public desktop surface consistently includes several recurring themes: Cowork, Adham Code Desktop, file handling, desktop extensions, and computer use.
 These should be treated as the current baseline product direction, even if the exact UI details continue to evolve.
 For a clone, this means the minimum roadmap should assume more than a chat window plus model API wrapper.

Cowork emergence
External release tracking places the initial Cowork launch in January 2026, followed shortly by wider availability to additional paid users.
​ Anthropic’s current help documentation now presents Cowork as a normal supported part of the desktop app for paid plans, which suggests the launch phase has matured into a mainstream desktop capability.
​ A clone should therefore treat Cowork-style orchestration as a durable product area, not as a temporary experiment.

Desktop Extensions milestone
Anthropic’s help center release notes mention admin controls for desktop extensions, including the ability for Team and Enterprise plans to enable or disable public extensions and upload custom ones.
​ Security analysis also describes Adham Desktop Extensions as MCP servers packaged into .mcpb bundles and distributed through Anthropic’s extension marketplace flow.
​ Together, these sources show that extensions are not just local config tricks but a governed install surface with packaging, policy, and risk implications.

Computer use milestone
Anthropic’s help center says Adham can use the computer in Cowork and Adham Code to open files, run dev tools, click, type, and navigate the screen, with the feature exposed as a research preview for some paid users.
​ Release reporting also frames computer use as a major desktop advance requiring permission handling and opt-in enablement.
 A clone should mark this as a major architectural breakpoint because it changes the desktop app from a passive interface into an active operator.

File and preview milestone
Adham Code Desktop documentation highlights live app preview with dev servers, HTML files, and PDFs inside the desktop environment.
​ Anthropic release notes also mention artifact publishing behaviors and broader output-related capabilities such as file generation and embed codes for published artifacts.
​ This means the clone roadmap should explicitly separate chat, preview, artifacts, and saved files rather than collapsing them into one message stream.

Task scheduling milestone
April 2026 release reporting says Cowork gained recurring and on-demand scheduled tasks.
​ That is a meaningful shift because it turns the desktop app from a purely interactive assistant into a system that can execute planned work later.
​ A clone should therefore treat scheduling as a distinct subsystem with job history, triggers, run status, and entitlement checks.
​

Customize surface milestone
Release tracking in April 2026 says Adham Desktop introduced a new Customize section that groups skills, plugins, and connectors in one place.
​ This is an important product signal because it suggests Anthropic is converging scattered integrations into a single management surface.
​ A clone should mirror that trend by planning a unified customization hub rather than separate hidden settings for each integration type.

Admin control milestone
Anthropic’s help center release notes call out admin controls for desktop extensions on Team and Enterprise plans.
​ That indicates governance features are becoming part of the official desktop story, not just enterprise backend tooling.
​ A clone targeting professional use should therefore reserve space for allowlists, blocklists, extension approval, and custom extension distribution.

Artifact sharing milestone
Anthropic’s release notes say users on free, Pro, or Max plans can generate embed codes for published artifacts.
​ Even though this is not the same as office-file generation, it confirms artifacts are treated as shareable objects with distribution semantics of their own.
​ A clone should therefore maintain separate lifecycle handling for previews and artifacts, even if its first version does not implement public embedding.
​

Stable versus recent features
The safest clone strategy is to divide capabilities into three buckets.

Stable baseline, such as desktop chat surfaces, files, and supported paid-plan Cowork access.

Recent but clearly strategic, such as computer use, scheduled tasks, and the Customize hub.

Higher-risk or packaging-heavy areas, such as extension marketplaces, custom extension governance, and public artifact sharing.

This separation helps the team avoid building every feature at once while still aligning with the observed product direction.

Recommended clone use
This tracker should be used as the source file for feature maturity labels in the rest of the docs.
 For example, the architecture file can mark computer use and scheduled tasks as second-wave capabilities, while the product overview and feature inventory can describe them as current direction with staged implementation.
 That makes the clone roadmap more honest and easier to manage.
​

Update rule
This file should be updated whenever Anthropic publishes a notable desktop, Cowork, or release-notes change affecting files, permissions, extensions, tasks, or plan gating.
 Each new entry should include date, capability, source, confidence level, and clone impact so the document stays actionable instead of becoming a raw link dump.
​ That discipline will help the repo remain useful even as the product shifts quickly.

