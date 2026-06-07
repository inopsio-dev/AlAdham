Desktop Extensions
This document focuses on Adham Desktop Extensions as the install, packaging, and trust layer around MCP servers in Adham Desktop.
​ Anthropic presents Desktop Extensions as a way to make MCP server installation one click, removing much of the setup friction that previously required manual config editing and dependency management.
​ For a clone, Desktop Extensions should be treated as a first-class subsystem, not just a convenience feature on top of MCP.
​

What a Desktop Extension is
Anthropic describes a Desktop Extension as a packaged MCP server bundle that Adham Desktop can install and configure for the user.
​ The extension bundle includes a manifest and may also include server code, dependencies, and optional assets such as an icon.
​ In practical terms, the extension is the distributable unit while MCP remains the runtime protocol underneath it.
​

Package structure
Anthropic’s engineering article shows the extension package as a ZIP-style archive with a required manifest.json and optional directories such as server/, dependency folders, and an icon.png file.
​ Anthropic also says the only required file is the manifest, although real extensions typically include the runtime files needed for Node.js, Python, or classic executable-based implementations.
​ A clone should therefore support both minimal manifest-only packages and full self-contained packages that bundle code plus dependencies.
​

Manifest role
Anthropic says the manifest contains human-readable metadata such as name, description, and author, plus declarations for features, prompts, user configuration, and runtime requirements.
​ This makes the manifest the contract between the extension author and the desktop host.
​ For cloning, the manifest should become the canonical source for extension identity, capability declarations, config schema, launch behavior, permissions, and compatibility requirements.
​

Supported runtime styles
Anthropic’s package examples explicitly show Node.js and Python extension layouts, and the article also refers to classic binaries or executables as a supported extension type.
​ That means the host should not hard-code a single runtime assumption.
​ A clone should support at least three extension runtime modes: Node-based, Python-based, and executable-based, each with its own launcher strategy and dependency validation path.
​

Install experience
The core value proposition of Desktop Extensions is a simplified install experience.
​ Anthropic says the user can install a supported extension with one click, after which Adham Desktop gathers configuration, validates it, stores sensitive values securely, and makes the extension available to Adham.
​ A clone should therefore implement an install wizard with extension details, required permissions, configuration fields, validation, confirmation, and post-install health checks.
​

Configuration experience
Anthropic emphasizes that Desktop Extensions ask users for required configuration values before activation.
​ Those values may be mapped into arguments or environment variables depending on how the extension was designed.
​ A clone should provide a typed configuration form system with support for plain strings, secrets, booleans, URLs, file paths, optional defaults, and validation constraints declared in the manifest.
​

Enable, disable, and update lifecycle
Although the public article focuses on creation and installation, any real extension system also needs lifecycle controls inside the app.
​ At minimum, the clone should support install, enable, disable, configure, update, inspect, and uninstall actions for each extension.
 These lifecycle controls should be exposed in a dedicated extensions manager rather than hidden in low-level developer settings.
​

Trust and security model
Desktop Extensions materially expand Adham’s reach into the user’s local system, which makes trust signaling essential.
 Anthropic says the host stores sensitive configuration securely, while third-party security reporting has highlighted the risks of unsandboxed or highly privileged extension execution in desktop environments.
 A clone should therefore present extension provenance, publisher identity, requested capabilities, risk level, last update time, and clear kill-switch controls before and after installation.

Permission surfaces
A strong extension system should expose permissions as an explicit concept rather than an implementation side effect.
 The user should be able to see whether an extension can access local files, execute commands, read external data, use network access, or interact with high-risk services.
 These permissions should be visible before install, reviewable after install, and revocable without forcing the user to delete the extension entirely.

Runtime responsibilities of the host
Anthropic’s extension model implies that Adham Desktop is responsible for much more than simply unpacking files.
​ The host must validate manifests, collect config, map inputs into runtime launch parameters, start the server, supervise its lifecycle, and expose resulting tools to Adham sessions.
​ In a clone, the Desktop Extensions manager should therefore be tightly integrated with the MCP runtime, process supervisor, secret store, and permission manager.
​

Developer experience
Anthropic’s article includes authoring guidance such as creating the manifest, handling user configuration, packaging the extension, and testing it locally.
​ That means Desktop Extensions are intended not only for end users but also for extension developers who need a predictable packaging target.
​ A clone should eventually include a public extension SDK or packaging CLI, a manifest schema reference, local test tooling, and sample extensions for Node, Python, and executable runtimes.
​

Suggested clone UI
A practical clone should include an Extensions screen with the following views.
​ It should have a browse or import view for new packages, a details view for each extension, a config view, a health or logs panel, and an installed list with enable or disable actions.
​ If the clone later supports extension publishing, it should also add verification badges, publisher pages, update notes, and compatibility metadata.

Recommended safety posture
Because extension execution can affect the host system, the clone should adopt a conservative default posture even if Anthropic’s public UX appears frictionless.
 New extensions should default to disabled until configuration and permissions are reviewed, high-risk capabilities should trigger additional confirmation, and logs or recent actions should be visible to the user.
 This safety layer is especially important if the clone combines low-risk data connectors with high-risk local executors in the same workflow graph.
​

Clone implementation priority
The first implementation milestone should support importing a packaged extension, validating the manifest, collecting config, launching a local stdio server, and listing the tools it exposes.
​ The second milestone should add extension lifecycle management, health monitoring, updates, and stronger permission UX.
 Only after those basics are stable should the clone expand into richer marketplaces, trust scoring, publisher ecosystems, or automated extension recommendations.