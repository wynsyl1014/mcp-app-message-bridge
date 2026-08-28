# Event lifecycle

## Minimum useful lifecycle

```text
pending
  ↓ reserveNext()
reserved
  ↓ ui/message accepted
 delivered
```

If dispatch fails:

```text
reserved
  ↓ release()
pending
```

This is enough for a prototype.

## Production lifecycle

For a bridge that runs unattended, use a stronger lifecycle:

```text
pending
  ↓
reserved
  ↓
host_sent
  ↓
claimed
  ↓
completed
```

Suggested meanings:

- `pending`: available to a listener.
- `reserved`: one listener owns the event; no second listener may dispatch it.
- `host_sent`: the host accepted the `ui/message` request.
- `claimed`: the target conversation turn/MCP flow correlated itself with `eventId`.
- `completed`: project-specific turn completion or outbound reply completion occurred.

## Why `eventId` matters

Polling, mobile background/resume, network retries, multiple cards, and UI remounts all create duplicate opportunities.

Every event should have a stable identity generated before it reaches the listener:

```ts
type BridgeEvent = {
  id: string; // stable, unique, immutable
  ...
};
```

Use that ID for:

- unique database constraints,
- reservation locks,
- idempotent delivery,
- model-turn correlation,
- outbound reply routing,
- audit/debugging.

## Lease / stale recovery

A listener can reserve an event and disappear before sending it.

A production backend should store `reservedAt` and optionally `reservedBy`, then release old unclaimed reservations after a bounded timeout.

Do not rely on browser memory to clear a reservation.

## Session scope

If several conversations or users can mount a listener, `reserveNext()` must include a server-derived scope. Do not let the model choose arbitrary session routing fields when the server can derive them from the authenticated MCP request/session.
