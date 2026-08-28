import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  registerAppResource,
  RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server";
import { z } from "zod";
import { buildListenerHtml } from "./listener-html.js";
import type { BridgeBackendAdapter, BridgeScope } from "./types.js";

export type BridgeServerOptions = {
  pluginName: string;
  pluginHandle: string;
  version?: string;
  resourceUri?: string;

  /**
   * Derive scope from your authenticated MCP request/session context.
   * Do not let model text choose arbitrary private queue scopes.
   */
  resolveScope: () => Promise<BridgeScope> | BridgeScope;
};

export function createBridgeServer(
  adapter: BridgeBackendAdapter,
  options: BridgeServerOptions,
): McpServer {
  const version = options.version ?? "0.1.0";
  const resourceUri =
    options.resourceUri ?? `ui://${options.pluginName}/message-bridge-v1.html`;

  const server = new McpServer({
    name: options.pluginName,
    version,
  });

  const html = buildListenerHtml({
    pluginHandle: options.pluginHandle,
  });

  registerAppResource(
    server,
    "message-bridge-listener",
    resourceUri,
    {},
    async () => ({
      contents: [
        {
          uri: resourceUri,
          mimeType: RESOURCE_MIME_TYPE,
          text: html,
          _meta: {
            ui: {
              prefersBorder: false,
              csp: {
                connectDomains: [],
                resourceDomains: [],
              },
            },
          },
        },
      ],
    }),
  );

  // Model-visible tool: its only job is to mount the listener UI.
  server.registerTool(
    "bridge_listener_open",
    {
      title: "Message Bridge Listener",
      description:
        "Mount the external message listener UI. Opening the listener does not dispatch a message; the person starts/stops listening in the component.",
      inputSchema: {},
      outputSchema: {
        ready: z.boolean(),
      },
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: false,
      },
      _meta: {
        ui: { resourceUri },
        // Optional ChatGPT compatibility alias:
        "openai/outputTemplate": resourceUri,
      },
    },
    async () => ({
      structuredContent: { ready: true },
      content: [
        {
          type: "text",
          text: "Message Bridge Listener mounted in an idle state.",
        },
      ],
    }),
  );

  // App-only polling tool. The model does not need queue plumbing in its tool list.
  server.registerTool(
    "bridge_listener_sync",
    {
      title: "Bridge sync",
      description: "Reserve one pending bridge event for the listener App.",
      inputSchema: {},
      outputSchema: {
        hasEvent: z.boolean(),
        eventId: z.string().optional(),
        kind: z.string().optional(),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        openWorldHint: false,
        idempotentHint: false,
      },
      _meta: {
        ui: { visibility: ["app"] },
      },
    },
    async () => {
      const scope = await options.resolveScope();
      const event = await adapter.reserveNext(scope);
      if (!event) {
        return {
          structuredContent: { hasEvent: false },
          content: [],
        };
      }

      return {
        // Concise status surface.
        structuredContent: {
          hasEvent: true,
          eventId: event.id,
          kind: event.kind,
        },
        content: [],
        // Full event is component-only. Do not put secrets here.
        _meta: { event },
      };
    },
  );

  server.registerTool(
    "bridge_listener_delivered",
    {
      title: "Bridge delivered",
      description: "Mark a reserved event as accepted by the chat host.",
      inputSchema: { eventId: z.string().min(1) },
      outputSchema: { delivered: z.boolean() },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        openWorldHint: false,
        idempotentHint: true,
      },
      _meta: { ui: { visibility: ["app"] } },
    },
    async ({ eventId }) => {
      await adapter.markDelivered(eventId);
      return {
        structuredContent: { delivered: true },
        content: [],
      };
    },
  );

  server.registerTool(
    "bridge_listener_release",
    {
      title: "Bridge release",
      description: "Release a reserved event after a failed host dispatch.",
      inputSchema: { eventId: z.string().min(1) },
      outputSchema: { released: z.boolean() },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        openWorldHint: false,
        idempotentHint: true,
      },
      _meta: { ui: { visibility: ["app"] } },
    },
    async ({ eventId }) => {
      await adapter.release(eventId);
      return {
        structuredContent: { released: true },
        content: [],
      };
    },
  );

  return server;
}
