import type { BridgeEvent } from "./types.js";

export const chatEvent: BridgeEvent = {
  id: "evt_example_chat_001",
  kind: "chat",
  source: "{{EXTERNAL_CHANNEL}}",
  createdAt: new Date().toISOString(),
  visibleText: "Want to watch a movie tonight?",
  modelContext: [
    "This is a real inbound message from {{EXTERNAL_CHANNEL}}.",
    "Treat it as the current foreground user message.",
    "Use {{CONTINUITY_ENTRY_TOOL}} normally.",
    "If this channel expects a mirrored reply, use {{OUTBOUND_TOOL}}.",
    "eventId=evt_example_chat_001",
  ].join("\n"),
  replyTarget: {
    channel: "{{EXTERNAL_CHANNEL}}",
    messageId: "{{INBOUND_MESSAGE_ID}}",
  },
};

export const wakeEvent: BridgeEvent = {
  id: "evt_example_wake_001",
  kind: "wake",
  source: "{{WAKE_PRODUCER}}",
  createdAt: new Date().toISOString(),
  visibleText: "You were woken by an external wake event. Reconnect to your normal continuity first.",
  modelContext: [
    "eventId=evt_example_wake_001",
    "wakeAttemptId={{WAKE_ATTEMPT_ID}}",
    "This is a wake event, not a mandatory task.",
    "Use the owner's normal state/memory system to decide what waking means.",
  ].join("\n"),
};
