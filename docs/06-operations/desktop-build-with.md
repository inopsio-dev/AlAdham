Public evidence strongly suggests Adham Desktop is built with Electron, not a fully native macOS or Windows UI stack.

That conclusion is also consistent with Anthropic’s desktop-extension architecture, which says Adham Desktop ships with a built-in Node.js runtime, supports local packaged extensions, and uses MCP server communication patterns that fit very naturally with an Electron-style desktop shell.

Most likely stack
The clearest publicly visible framework signal is Electron, based on repeated third-party discussion specifically identifying Adham Desktop as an Electron app.

Electron itself is a cross-platform framework built on Chromium and Node.js, which fits Adham Desktop’s need to support rich web-style UI, local runtimes, packaged extensions, and desktop integration across macOS and Windows.

What is confirmed
Anthropic’s engineering post confirms Adham Desktop includes a built-in Node.js runtime for Desktop Extensions and supports packaged local extensions with a manifest-driven model.

Adham Code Desktop docs also show desktop-specific preview behavior, local project configuration via .claude/launch.json, and integrated desktop surfaces like previews and file-aware workflows, which are all consistent with a web-tech desktop host rather than a pure native UI framework.

What is not confirmed
Anthropic does not appear, from the sources surfaced here, to explicitly publish a line saying “Adham Desktop is built with Electron.”

So the careful wording is: Electron is highly likely, but not officially specified in the reviewed Anthropic docs.

Practical clone advice
If your goal is to clone Adham Desktop behavior, Electron is the safest framework choice because it matches the observed product shape: cross-platform desktop shell, web UI, Node-backed local runtime, IPC-friendly architecture, previews, and extension hosting.

A sensible modern stack would be:

Electron for the desktop shell and OS integration.

React or another web UI framework for the interface layer, inferred because Electron apps commonly use web frontends, though this part is not confirmed for Adham specifically.

Node.js for local extension/runtime services, which Anthropic explicitly confirms is bundled in Adham Desktop for extensions.

Best wording for your docs
You should write it like this in the spec: “Adham Desktop appears to be built on Electron or an Electron-like web desktop architecture; Anthropic publicly confirms bundled Node.js and packaged local extensions, but the exact UI framework beyond that is not explicitly documented in the reviewed official sources.”

