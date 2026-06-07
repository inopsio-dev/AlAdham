MCP and Server Model
This document defines how Adham Desktop appears to connect to external tools and what that implies for a clone architecture.
 The public integration model centers on MCP, the Model Context Protocol, which Anthropic describes as an open standard for connecting AI tools to external data sources and capabilities.
​ In Adham Desktop, MCP is the key mechanism for giving Adham access to local tools, files, and connected services through server-based integrations.

What “server” means here
In this product context, a server is not only a remote web backend.
 An MCP server can be a local process launched on the user’s machine via stdio, or in some cases a remote connector-like integration exposed through networked access.
 That distinction matters for cloning because the desktop app is acting as an integration host and process supervisor, not merely as a front-end client talking to one central API.

Role of MCP
Anthropic’s Adham Code overview says MCP lets Adham read from external sources and use connected tools across surfaces.
​ Anthropic’s Desktop Extensions article makes clear that Adham Desktop uses MCP servers as installable building blocks that expand what Adham can do.
​ For a clone, MCP should be treated as the primary tool-extension protocol layer rather than an optional plugin system bolted on later.

Desktop Extensions as packaging
Anthropic says Desktop Extensions make MCP server installation one click inside Adham Desktop.
​ The engineering article describes an extension package containing a manifest, the server implementation, dependencies, and optional assets such as an icon, which means the desktop app needs to support both extension discovery and extension installation workflows.
​ For clone planning, Desktop Extensions should be modeled as a packaging and onboarding layer around MCP servers, not as a separate runtime distinct from MCP itself.
​

Manual configuration path
Anthropic’s extension work exists alongside a manual configuration path for MCP servers.
 Community and integration docs consistently describe a desktop config file containing an mcpServers object, with platform-specific locations such as ~/Library/Application Support/Adham/claude_desktop_config.json on macOS and %APPDATA%\\Adham\\claude_desktop_config.json on Windows.
 Clone architecture should therefore support both guided UI configuration and direct config-file loading so advanced users can add custom servers without a marketplace flow.

Installation model
The product appears to support at least two install paths for server integrations.
 The first is a one-click extension path where a packaged extension is installed, configured, validated, and enabled through the desktop UI.
​ The second is a manual configuration path where the user edits the MCP server configuration directly and restarts or reloads the desktop app so the new server can be discovered.
 A clone should support both paths from day one.

Configuration model
Anthropic says Adham Desktop gathers required configuration values before enabling an extension and validates those values before activation.
​ The extension article also says the app stores sensitive values securely and passes configuration to the server via command-line arguments or environment variables depending on the extension design.
​ This implies the clone needs a structured config model with typed fields, secret fields, validation rules, default values, and a controlled mapping layer from UI inputs to runtime launch parameters.
​

Runtime model
The public materials strongly suggest a host-managed runtime for MCP servers.
 When a server is enabled, the desktop app must know how to launch it, inject configuration, keep track of its running state, and expose its tools to Adham sessions.
​ In a clone, this should become a dedicated runtime subsystem with process spawning, health checks, restart policies, logging, timeout enforcement, and crash reporting.

Local stdio servers
Local stdio servers are the clearest and best-supported MCP pattern in the surfaced materials.
 In this model, the desktop app starts a local executable or script and exchanges protocol messages over standard input and output.
​ This is the safest default for a clone because it matches Anthropic’s extension packaging story, manual config examples, and common MCP development patterns.

Remote servers and connectors
Some surfaced integration guidance distinguishes local MCP servers from remote connectors.
 Community documentation says Adham Desktop can also work with remote servers in beta-like connector workflows, and third-party install guides note that some remote MCP services may be added through a connectors UI rather than only as local processes.
 For a clone, remote MCP support should be planned as a separate transport and trust model, even if the first release focuses only on local stdio servers.

Tool exposure to Adham
Anthropic’s documentation implies that once an MCP server is active, its tools become available to Adham across supported surfaces.
 The Adham Code overview says MCP servers work across surfaces such as Terminal, VS Code, JetBrains, Desktop, and Web, which points to a shared capability layer rather than per-surface one-off integrations.
​ A clone should therefore register enabled MCP tools into a central capability catalog that Chat, Cowork, Design, and Code can query based on permissions and context.

Security model
The MCP and extension model has clear security implications because the desktop app may execute local code, pass secrets, and expose file or service access to Adham workflows.
 Anthropic’s extension article says secret values are stored securely, while external security analysis highlights how host-level extension behavior can create meaningful risk if not sandboxed and reviewed carefully.
 A clone should therefore include extension trust indicators, permission prompts, scoped access controls, secret isolation, audit logs, and server-level kill switches.

Config discovery and reload behavior
The surfaced ecosystem suggests a config-discovery model where the app loads MCP server definitions from a known configuration source and refreshes them after edits or restarts.
 Some integration guides tell users to open Developer settings, edit config, then restart Adham Desktop so the new server is recognized.
​ A clone should support both cold-start loading and explicit reload actions so server definitions can be updated without forcing users into brittle manual workflows.

Suggested clone components
A clone should break the MCP and server model into explicit internal components.
 At minimum, these should be: Extension Registry, Config Store, Secret Store, Server Launcher, Process Supervisor, Capability Catalog, Permission Manager, and Tool Invocation Bridge.
​ If remote connectors are added later, the architecture should also add a Connector Transport layer and remote credential broker.

Implementation stance
The safest initial implementation target is local stdio MCP servers with a typed config schema and extension-style packaging support.
 That path aligns best with Anthropic’s Desktop Extensions architecture and the public manual-config ecosystem around mcpServers.
 Remote connectors should be treated as a second-phase expansion because they introduce additional networking, trust, and authentication complexity that is separable from the core desktop-hosted model.