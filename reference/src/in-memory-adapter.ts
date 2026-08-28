import type {
  BridgeBackendAdapter,
  BridgeEvent,
  BridgeScope,
} from "./types.js";

type Stored = {
  event: BridgeEvent;
  status: "pending" | "reserved" | "delivered";
  sessionKey: string;
};

/**
 * Demo-only adapter.
 * Replace with PostgreSQL / Redis / Supabase / Firebase / your own API.
 */
export class InMemoryBridgeAdapter implements BridgeBackendAdapter {
  private readonly rows = new Map<string, Stored>();

  enqueue(sessionKey: string, event: BridgeEvent): void {
    if (this.rows.has(event.id)) return;
    this.rows.set(event.id, { event, status: "pending", sessionKey });
  }

  async reserveNext(scope: BridgeScope): Promise<BridgeEvent | null> {
    for (const row of this.rows.values()) {
      if (row.sessionKey !== scope.sessionKey) continue;
      if (row.status !== "pending") continue;
      row.status = "reserved";
      return row.event;
    }
    return null;
  }

  async markDelivered(eventId: string): Promise<void> {
    const row = this.rows.get(eventId);
    if (!row) throw new Error(`Unknown event: ${eventId}`);
    if (row.status === "delivered") return; // idempotent
    if (row.status !== "reserved") {
      throw new Error(`Event ${eventId} is not reserved`);
    }
    row.status = "delivered";
  }

  async release(eventId: string): Promise<void> {
    const row = this.rows.get(eventId);
    if (!row || row.status === "delivered") return;
    row.status = "pending";
  }
}
