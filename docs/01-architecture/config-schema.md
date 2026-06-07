Config Schema
This document defines a clone-ready configuration model for Adham Desktop integrations, with emphasis on MCP server configuration and extension-backed runtime settings.
 Public ecosystem examples consistently show Adham Desktop using a JSON file centered on an object, and Anthropic’s Desktop Extensions work adds typed configuration, validation, and secure secret handling on top of that baseline.
 The schema below is designed to be compatible with the observed ecosystem shape while adding fields a production clone will need for reliability and safety.

Baseline shape
The smallest widely used config structure is a JSON object with an map.
 Each key is a logical server name, and each value contains launch or connection details such as , , and optional SHELL=/bin/bash
E2B_TEMPLATE_ID=c3dwju1onomnjg3f0c4j
E2B_EVENTS_ADDRESS=http://192.0.2.1
PWD=/home/user
LOGNAME=user
HOME=/home/user
E2B_SANDBOX_ID=i1n2ghghsnpnppzmbimqo
USER=user
SHLVL=0
PS1=\w $
PATH=/usr/local/bin:/usr/bin:/bin:/usr/local/games:/usr/games
E2B_SANDBOX=true
_=/usr/bin/env values for local process execution.
 For a clone, this baseline should remain supported to preserve compatibility with familiar MCP configuration patterns.

Minimal observed example
This style of config is shown in third-party Adham Desktop MCP setup guides and in many public server installation examples.

Clone schema goals
The clone schema should satisfy five goals.
 It should remain easy for advanced users to edit manually, preserve compatibility with common patterns, support both extension-installed and manually defined servers, separate secrets from ordinary configuration, and expose enough metadata for validation, permissions, and lifecycle management.
 These goals argue for a layered schema rather than a flat process-launch dictionary alone.
​

Recommended top-level schema
A strong top-level clone config should include the following sections.

should remain the primary compatibility surface for server definitions.
 should track installed package-backed integrations and their host-managed state.
​ can support environment-specific overrides such as local, remote, work, or personal contexts.
 and provide the extra control surface needed for a secure desktop host.

Recommended entry schema
Each entry should support both minimal compatibility and richer host-managed metadata.

This schema keeps familiar fields like , , and SHELL=/bin/bash
E2B_TEMPLATE_ID=c3dwju1onomnjg3f0c4j
E2B_EVENTS_ADDRESS=http://192.0.2.1
PWD=/home/user
LOGNAME=user
HOME=/home/user
E2B_SANDBOX_ID=i1n2ghghsnpnppzmbimqo
USER=user
SHLVL=0
PS1=\w $
PATH=/usr/local/bin:/usr/bin:/bin:/usr/local/games:/usr/games
E2B_SANDBOX=true
_=/usr/bin/env while adding operational and provenance metadata needed by the desktop host.

Field definitions
The recommended fields should behave as follows.

Field	Type	Purpose
boolean	Whether the server should be loaded and exposed to Adham sessions.
​
string	Connection type such as , and later possibly , , or connector-specific modes.
string	Executable used to launch a local process server.
string[]	Ordered process arguments for local launch.
​
SHELL=/bin/bash		
E2B_TEMPLATE_ID=c3dwju1onomnjg3f0c4j		
E2B_EVENTS_ADDRESS=http://192.0.2.1		
PWD=/home/user		
LOGNAME=user		
HOME=/home/user		
E2B_SANDBOX_ID=i1n2ghghsnpnppzmbimqo		
USER=user		
SHLVL=0		
PS1=\w $		
PATH=/usr/local/bin:/usr/bin:/bin:/usr/local/games:/usr/games		
E2B_SANDBOX=true		
_=/usr/bin/env	object	Environment variable mapping, preferably secret-aware.
string/null	Optional working directory for the launched process.
​
number	Launch or health timeout for the host supervisor.
​
string	Restart behavior such as , , or .
​
string	Origin such as , , or .
​
string/null	Link back to the installed Desktop Extension when applicable.
​
string[]	Declared capability boundaries for review and enforcement.
string	Human-readable explanation for settings screens.
​
string[]	Optional classification for discovery and UI grouping.
​
Secret handling
Anthropic says Adham Desktop stores sensitive extension values securely rather than treating them like plain config values.
​ A clone should therefore avoid storing live secrets directly in the main config file whenever possible.
 The recommended pattern is to allow secret references in config, such as , while keeping actual secret material in a separate encrypted secret store managed by the desktop host.
​

Transport types
The first clone release should prioritize , because it is the most visible and stable pattern in the surfaced Adham Desktop MCP ecosystem.
 However, the schema should reserve room for other transport styles, including local or remote HTTP and SSE-like models that appear in community experiments and beta-style connector discussions.
 Using an explicit field prevents the schema from becoming locked into process launch only.
​

Extension-backed config
An extension-installed server should look like a normal entry at runtime, but it should also retain extension metadata for lifecycle management.
​ The clone should therefore track extension identity, installed version, manifest hash, publisher, and install source in a parallel section while linking the active server entry back via .
​ This keeps runtime configuration and package lifecycle related but not identical.
​

Suggested section
This section is not part of the minimal public shape, but it is useful for a real desktop host that must track install state and risk posture over time.

Permissions schema
Because desktop-hosted servers may reach local files, commands, or external services, permissions should be a first-class config domain.
 The clone should not infer all risk only from launch commands.
​ A simple first-pass permission vocabulary could include , , , , , , , and .

Validation rules
The host should validate configuration before a server is enabled.
​ At minimum, validation should ensure that is recognized, local servers include a valid , is an array, environment values are strings or secret references, and permission declarations match known tokens.
 If config comes from an extension, the host should also validate consistency between manifest requirements and resolved runtime config.
​

Profiles and overrides
The public desktop ecosystem already distinguishes local and remote contexts in Adham Code, which suggests future need for configuration profiles.
 A clone can support this by allowing named profiles that override server enablement, env mappings, or permission grants based on environment.
​ Profiles are not required for basic MCP support, but they will become useful if the clone supports multiple workspaces, tenants, or execution targets.
​

Config file location strategy
Community and ecosystem documentation disagree on exact config paths, with examples referencing the macOS application-support path, the Windows roaming profile path, and sometimes a hidden location.
 Because path behavior appears to vary across tools and over time, the clone should document one canonical config path per platform and provide an in-app “Edit Config” action to avoid path confusion.
 The app should also display which config file is active so users can debug loading problems quickly.
​

Backward compatibility stance
To maximize ecosystem compatibility, the clone should accept simple MCP JSON definitions that only specify , , and SHELL=/bin/bash
E2B_TEMPLATE_ID=c3dwju1onomnjg3f0c4j
E2B_EVENTS_ADDRESS=http://192.0.2.1
PWD=/home/user
LOGNAME=user
HOME=/home/user
E2B_SANDBOX_ID=i1n2ghghsnpnppzmbimqo
USER=user
SHLVL=0
PS1=\w $
PATH=/usr/local/bin:/usr/bin:/bin:/usr/local/games:/usr/games
E2B_SANDBOX=true
_=/usr/bin/env under .
 When those minimal entries are loaded, the host can internally populate defaults for omitted fields such as , , , and .
​ This approach keeps the config approachable for manual editing while still enabling a richer internal runtime model.
​

Recommended first implementation
The first implementation should support JSON parsing, schema validation, secret references, launch parameters, extension linkage, and in-app editing or import flows.
 It should also write config changes atomically and surface validation errors clearly, because community discussions show that malformed config can lead to silent startup failures and poor troubleshooting experiences.
 Once that base is stable, the clone can expand into profile inheritance, remote transports, and richer policy enforcement.
