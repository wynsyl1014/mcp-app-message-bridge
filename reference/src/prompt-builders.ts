import type { BridgeEvent } from "./types.js";

export type MessageContextOptions = {
  externalChannel: string;
  continuityEntryTool?: string;
  outboundTool?: string;
};

/**
 * Example only. Keep operational bridge context small; durable identity/memory
 * belongs in the owner's normal continuity system.
 */
export function buildInboundModelContext(
  eventId: string,
  options: MessageContextOptions,
): string {
  return [
    `This is a real inbound message from ${options.externalChannel}.`,
    "Treat it as the current foreground user message.",
    options.continuityEntryTool
      ? `Use ${options.continuityEntryTool} through the normal continuity flow.`
      : "Use the owner's normal continuity flow.",
    options.outboundTool
      ? `If this channel expects a mirrored reply, use ${options.outboundTool}.`
      : "No external reply tool is specified by this bridge example.",
    `eventId=${eventId}`,
  ].join("\n");
}

export function buildWakeModelContext(input: {
  eventId: string;
  wakeAttemptId: string;
  producer: string;
}): string {
  return [
    `eventId=${input.eventId}`,
    `wakeAttemptId=${input.wakeAttemptId}`,
    `This wake was produced by ${input.producer}.`,
    "This is a wake event, not a mandatory task.",
    "Reconnect through the owner's normal state/memory system before deciding what to do.",
  ].join("\n");
}

export function withRouteHint(pluginHandle: string, event: BridgeEvent): string {
  const clean = pluginHandle.trim();
  const route = clean ? (clean.startsWith("@") ? clean : `@${clean}`) : "";
  return [route, event.visibleText.trim()].filter(Boolean).join("\n\n");
}
