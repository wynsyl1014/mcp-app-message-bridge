# Pitfalls and field notes

These are integration failures worth testing explicitly.

## 1. The model does not enter the intended MCP route

Symptom: the injected message appears, but the model answers without using the custom plugin/tool flow you expected.

Mitigation: put an explicit plugin/MCP route hint in the visible trigger when correct handling depends on that route. Verify routing in the actual host.

## 2. `ui/update-model-context` does not wake the model

Expected behavior. Context update alone does not create a follow-up.

Use:

```text
ui/update-model-context
→ ui/message
```

## 3. Context belongs to the wrong event

Repeated View context updates overwrite the previous View-provided context. If multiple events are staged before their messages, the last context can be paired with the wrong visible turn.

Mitigation: one reserved event at a time; context and message adjacent.

## 4. `_meta` was treated as hidden model prompt

Tool-result `_meta` is hidden **from the model** and delivered to the component. It cannot instruct the model.

Use `ui/update-model-context` for chat-invisible model context.

## 5. Listener mounts and immediately creates a turn

This makes opening/rendering the card itself a side effect and creates races with the model/tool call that mounted it.

Mitigation: opening should mount in an idle/paused state. Start polling/listening deliberately, or delay initial sync until the tool call that created the UI is fully settled.

## 6. Two listener cards dispatch the same event

Multiple conversations/tabs/cards can poll the same backend.

Mitigation: server-side reservation plus, for stricter systems, a single active listener lease per intended scope. New listener instances can invalidate older ones.

## 7. Mobile/background suspension looks like a reliable daemon

An iframe/PWA/browser timer can be suspended by the OS. Polling is opportunistic, not a guaranteed background service.

Mitigation: keep authoritative pending events in the backend. On resume/focus, sync again. For true always-on behavior, the event producer and queue live server-side; the card is only the door that must currently be available to the host.

## 8. Old automatic events flood in after listener restart

If every missed schedule point is stored as pending, reopening a listener can replay obsolete wake/care events.

Mitigation: decide replay semantics per producer. Real user messages usually deserve durable pending delivery; ephemeral wake/care signals often should only be eligible inside the current listening epoch.

## 9. Wake event collides with a real inbound user message

Two producers believe the door is free.

Mitigation: one backend arbiter/reservation path for all event sources, with explicit priority if necessary. Do not let each producer dispatch directly into the View.

## 10. Host accepted the message, but backend cannot tell which model turn owns it

`ui/message` acceptance only proves host delivery.

Mitigation for stronger reliability: include stable `eventId` in model context and require the target MCP entry tool to claim/correlate that event to the new turn.

## 11. External user never receives the AI reply

The visible assistant answer in the hosted conversation is not automatically mirrored to PWA/Telegram/Discord.

Mitigation: provide an outbound MCP tool or server route and tell the model when it must use it. Bind reply targets server-side when possible.

## 12. Cached old widget keeps running old behavior

Hosts may cache UI resources.

Mitigation: treat the `ui://...` resource URI as a cache/version key. Change the URI for breaking HTML/JS/CSS changes and update the tool metadata that points to it.

## 13. Secrets placed in `_meta`

`_meta` is hidden from the model, not from the component runtime.

Mitigation: secrets and authorization checks stay on the server. Give the component only the minimum data needed to render/dispatch.

## 14. App logic became the scheduler, queue, memory, and product

This makes the bridge hard to reason about and impossible to recover when the iframe remounts.

Mitigation: keep the App thin. Backend owns durable state. Producers own wake policy. AI continuity owns post-wake behavior.
