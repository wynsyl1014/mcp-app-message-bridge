import { buildWakeModelContext } from "../prompt-builders.js";
import { InMemoryBridgeAdapter } from "../in-memory-adapter.js";

/**
 * Demo: a scheduler/condition evaluator produces a normal BridgeEvent.
 * The bridge itself does not decide whether this wake should exist.
 */
export function enqueueWake(
  adapter: InMemoryBridgeAdapter,
  input: {
    sessionKey: string;
    wakeAttemptId: string;
    reasonLabel: string;
    createdAt: string;
  },
): void {
  const eventId = `wake:${input.wakeAttemptId}`;

  adapter.enqueue(input.sessionKey, {
    id: eventId,
    kind: "wake",
    source: "{{WAKE_PRODUCER}}",
    createdAt: input.createdAt,
    visibleText: input.reasonLabel,
    modelContext: buildWakeModelContext({
      eventId,
      wakeAttemptId: input.wakeAttemptId,
      producer: "{{WAKE_PRODUCER}}",
    }),
  });
}
