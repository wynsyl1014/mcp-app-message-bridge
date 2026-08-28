# Upstream protocol references

This repository intentionally keeps its bridge core close to the open MCP Apps protocol and current ChatGPT plugin guidance.

Verified when this reference was authored (2026-08-28):

- MCP App Views communicate with the host over JSON-RPC / `postMessage`.
- `ui/message` sends a user-role message into the host chat interface.
- `ui/update-model-context` updates View-provided model context without triggering a follow-up; a later user message (including `ui/message`) can consume it.
- A new View context update replaces the previous View-provided update.
- Tool-result `structuredContent` / `content` can be surfaced to both model and component.
- Tool-result `_meta` is component-only and hidden from the model.
- `_meta.ui.resourceUri` is the standards-first way to associate a tool with an MCP App UI resource.
- ChatGPT's `window.openai.sendFollowUpMessage` is a compatibility/extension surface; new portable UI should prefer `ui/message` where applicable.

Primary references:

- https://developers.openai.com/plugins/build/chatgpt-ui
- https://developers.openai.com/plugins/reference
- https://apps.extensions.modelcontextprotocol.io/api/classes/app.App.html
- https://apps.extensions.modelcontextprotocol.io/api/interfaces/app.McpUiMessageRequest.html
- https://apps.extensions.modelcontextprotocol.io/api/interfaces/app.McpUiUpdateModelContextRequest.html

If upstream behavior changes, update this document and the reference skeleton together.
