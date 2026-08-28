import { buildInboundModelContext } from "../prompt-builders.js";
import { InMemoryBridgeAdapter } from "../in-memory-adapter.js";

/**
 * Demo: map an inbound web/PWA message into the generic BridgeEvent contract.
 * In production, replace InMemoryBridgeAdapter with durable backend storage.
 */
export function acceptWebMessage(
  adapter: InMemoryBridgeAdapter,
  input: {
    sessionKey: string;
    messageId: string;
    text: string;
    createdAt: string;
  },
): void {
  const eventId = `web:${input.messageId}`;

  adapter.enqueue(input.sessionKey, {
    id: eventId,
    kind: "chat",
    source: "custom-web",
    createdAt: input.createdAt,
    visibleText: input.text,
    modelContext: buildInboundModelContext(eventId, {
      externalChannel: "custom-web",
      continuityEntryTool: "{{CONTINUITY_ENTRY_TOOL}}",
      outboundTool: "{{OUTBOUND_TOOL}}",
    }),
    replyTarget: {
      channel: "custom-web",
      messageId: input.messageId,
    },
  });
}
