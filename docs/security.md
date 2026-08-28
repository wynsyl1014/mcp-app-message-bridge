# Security notes

This repository intentionally omits authentication because auth must be integrated with the owner's existing backend and MCP deployment.

Minimum rules:

- Authorize every MCP tool server-side.
- Scope queue access to the authenticated user/session/conversation as appropriate.
- Never trust route IDs from model text when the server can derive/bind them.
- Never embed backend credentials or access tokens in App HTML/JavaScript.
- Treat tool-result `_meta` as model-hidden, **not secret**.
- Validate all event payloads before returning them to a widget.
- Treat widget input and tool results as untrusted at render boundaries.
- Add rate limits for polling/retries and multiple UI instances.
- Make delivery and outbound writes idempotent.
