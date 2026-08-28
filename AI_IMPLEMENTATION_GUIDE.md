# AI Implementation Guide

Use this document when someone gives you this repository and asks you to add the bridge to their own MCP project.

## 1. Inspect the existing system first

Find:

- the MCP server entry point,
- existing UI resources,
- backend/database access layer,
- external message ingress,
- session/conversation identifier available to MCP requests,
- any existing outbound reply tool,
- current deployment and caching strategy.

Do not create a second database, second MCP server, or second notification stack if the project already has suitable primitives.

## 2. Implement the backend adapter

Map the project's storage to the contract in `reference/src/types.ts`:

```ts
interface BridgeBackendAdapter {
  reserveNext(scope: BridgeScope): Promise<BridgeEvent | null>;
  markDelivered(eventId: string): Promise<void>;
  release(eventId: string): Promise<void>;
}
```

For a minimal demo, `pending → reserved → delivered` is enough.

For production, strongly consider:

- reservation lease / stale timeout,
- idempotency keys,
- deduplication,
- per-session scope,
- retry counter,
- created/reserved/delivered timestamps,
- optional claim/completion states when the model itself must acknowledge ownership.

## 3. Add two MCP tools, not one giant tool

Recommended split:

### `bridge_listener_open`

Visible to the model and App. Its job is to mount the listener UI.

### `bridge_listener_sync`

App-only. Its job is to reserve the next event and return the full event to the widget (preferably through tool-result `_meta`) plus a minimal structured status.

Optionally add App-only:

- `bridge_listener_delivered`
- `bridge_listener_release`

This keeps polling/queue plumbing out of the model's normal tool list.

## 4. Keep the UI dumb

The UI should mainly:

1. poll/sync deliberately,
2. reserve one event,
3. call `ui/update-model-context`,
4. call `ui/message`,
5. mark delivery or release on failure.

Do not move business scheduling, memory retrieval, or long-lived state into browser JavaScript.

## 5. Build the model context

The model context should contain operational facts the AI needs but the human does not need to see as a chat message.

Typical fields:

```text
eventId
source channel
source timestamp
reply target / inbound message id
event kind
wake attempt id (if any)
which MCP entry tool to call
which outbound tool to use
```

Keep it concise. Put durable personal context in the owner's actual continuity/memory system, not in a giant bridge prompt.

## 6. Build the visible trigger

If this turn must enter a specific MCP/plugin route, make that explicit.

Example pattern:

```text
@{{PLUGIN_HANDLE}}

{{EXTERNAL_MESSAGE_OR_WAKE_TRIGGER}}
```

Do not rely exclusively on the model guessing which custom MCP should be used.

This is an empirical routing reliability pattern. It is not required by MCP Apps itself.

## 7. Decide what delivery means

There are at least three useful milestones:

```text
reserved   = listener owns the backend event
host_sent  = ui/message accepted by the chat host
claimed    = the intended model/MCP turn identified the event
completed  = the turn/outbound action finished
```

The reference code stops at `host_sent` / `delivered` because claim/completion semantics are application-specific.

If duplicates would be harmful, implement server-side `claimed/completed` correlation using the stable `eventId`.

## 8. Add outbound routing only if needed

An external inbound channel does not automatically receive the AI's visible ChatGPT answer.

If the owner wants replies mirrored back to PWA/Telegram/Discord/etc., expose an outbound MCP tool such as:

```text
send_external_reply(content, replyTo)
```

Then make the inbound model context clearly tell the AI when to use it.

Bind `replyTo` server-side where possible; do not trust arbitrary routing IDs supplied by the model if they can be derived from the reserved event/session.

## 9. Add wake policy last

A wake scheduler is only an event producer.

It should produce the same `BridgeEvent` shape as a normal external chat message and let the bridge deliver it.

Keep these layers separate:

```text
Wake policy decides WHEN/WHY
Bridge decides HOW TO ENTER THE CONVERSATION
AI continuity decides WHAT TO DO AFTER WAKING
```

## 10. Test the failure cases

Before calling the integration done, test:

- UI mount with no dispatch,
- one normal inbound message,
- duplicate sync calls,
- message dispatch failure and release,
- stale reservation recovery,
- two listener cards/windows,
- background/suspended client then resume,
- cached old UI resource,
- routing without and with explicit plugin handle,
- outbound reply correlation,
- wake event colliding with a real user message.

See `docs/pitfalls.md` for the rationale behind these tests.
