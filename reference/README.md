# TypeScript reference skeleton

This directory contains copyable protocol plumbing, not a deployable product.

## Install / typecheck

```bash
npm install
npm run typecheck
```

## Files

- `src/types.ts` — event + backend adapter contracts.
- `src/in-memory-adapter.ts` — demo-only queue.
- `src/listener-html.ts` — dependency-free MCP App listener/dispatcher.
- `src/mcp-server.ts` — UI resource + open/sync/delivered/release tools.
- `src/example-events.ts` — ordinary chat and wake event examples.
- `src/prompt-builders.ts` — sample operational context builders.
- `src/demos/` — small ingress, wake-producer, and outbound-tool demos.

## Integration sketch

```ts
import {
  createBridgeServer,
  InMemoryBridgeAdapter,
} from "./src/index.js";

const adapter = new InMemoryBridgeAdapter();

const server = createBridgeServer(adapter, {
  pluginName: "{{PLUGIN_NAME}}",
  pluginHandle: "{{PLUGIN_HANDLE}}",
  resolveScope: () => ({ sessionKey: "{{SERVER_DERIVED_SESSION_KEY}}" }),
});
```

Then connect `server` to the transport your MCP deployment already uses.

Do not copy the in-memory adapter into production. Replace it with the project's real DB/API and make reservations durable.
