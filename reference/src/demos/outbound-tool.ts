import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { BridgeReplyTarget } from "../types.js";

export type ExternalReplySender = {
  /** Bind the reply target from trusted turn/session state, not model-supplied IDs. */
  resolveReplyTarget(): Promise<BridgeReplyTarget>;
  send(target: BridgeReplyTarget, content: string): Promise<{ messageId: string }>;
};

/**
 * Demo outbound tool. The model chooses only the content; server state chooses
 * where the reply goes.
 */
export function registerExternalReplyTool(
  server: McpServer,
  sender: ExternalReplySender,
): void {
  server.registerTool(
    "send_external_reply",
    {
      title: "Send external reply",
      description:
        "Send the current turn's reply back to the external channel bound to this inbound bridge event.",
      inputSchema: {
        content: z.string().min(1).max(50_000),
      },
      outputSchema: {
        sent: z.boolean(),
        messageId: z.string(),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        openWorldHint: true,
        idempotentHint: false,
      },
    },
    async ({ content }) => {
      const target = await sender.resolveReplyTarget();
      const result = await sender.send(target, content);
      return {
        structuredContent: {
          sent: true,
          messageId: result.messageId,
        },
        content: [
          {
            type: "text",
            text: "Reply sent to the server-bound external route.",
          },
        ],
      };
    },
  );
}
