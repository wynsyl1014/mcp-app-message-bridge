export type BridgeEventKind = "chat" | "wake" | "notification" | string;

export type BridgeReplyTarget = {
  channel: string;
  messageId?: string;
  subjectId?: string;
};

export type BridgeEvent = {
  /** Stable identity generated before the listener sees the event. */
  id: string;

  kind: BridgeEventKind;
  source: string;
  createdAt: string;

  /** Human-visible body. The widget may prefix a plugin route hint. */
  visibleText: string;

  /** Model-visible but chat-invisible operational context. */
  modelContext: string;

  /** Optional external reply route. Prefer server-side binding in production. */
  replyTarget?: BridgeReplyTarget;

  /** Non-secret project metadata. */
  metadata?: Record<string, unknown>;
};

export type BridgeScope = {
  /** Derive this from the authenticated MCP/session context in production. */
  sessionKey: string;
};

export interface BridgeBackendAdapter {
  reserveNext(scope: BridgeScope): Promise<BridgeEvent | null>;
  markDelivered(eventId: string): Promise<void>;
  release(eventId: string): Promise<void>;
}
