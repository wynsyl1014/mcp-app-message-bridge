# Context channels and visibility

There are three distinct channels. Mixing them is one of the easiest ways to build a bridge that looks correct but routes unreliably.

## 1. `ui/message`

Purpose: add a real user-role message to the host conversation.

It is visible in the conversation and can trigger the next model turn.

Conceptual request:

```ts
await hostRequest("ui/message", {
  role: "user",
  content: [{ type: "text", text: visibleText }],
});
```

Use it for the minimal trigger a person is allowed to see.

## 2. `ui/update-model-context`

Purpose: update model-visible context from the App View without creating a visible chat message or triggering a follow-up by itself.

Conceptual request:

```ts
await hostRequest("ui/update-model-context", {
  content: [{ type: "text", text: modelContext }],
  structuredContent: {
    bridgeEvent: { eventId, kind, source },
  },
});
```

Important semantic detail: repeated View context updates overwrite the previous View-provided context. Hosts normally use only the last update for the next user message (including `ui/message`).

Therefore dispatch one event as an adjacent pair:

```text
update-model-context(event A)
ui/message(event A)
```

Do not stage A, B, C via context updates and then send three messages.

## 3. Tool-result `_meta`

Purpose: deliver data to the App component while keeping it hidden from the model.

A server tool can return:

```ts
return {
  structuredContent: {
    hasEvent: true,
    eventId: event.id,
  },
  _meta: {
    event,
  },
};
```

Tool-result visibility:

```text
structuredContent / content → model + component
_meta                        → component only
```

`_meta` is **not** a secret vault. It is hidden from the model, but browser/UI code still receives it. Keep authorization and secrets server-side.

## Practical split

```text
Human should see it
→ ui/message

Model should know it, human need not see it
→ ui/update-model-context

Only widget plumbing should know it
→ tool-result _meta
```

## ChatGPT-specific helpers

ChatGPT exposes convenience/compatibility APIs on `window.openai`, including `sendFollowUpMessage` and `callTool`.

For new portable UI, prefer the MCP Apps standard methods when the standard already covers the capability. Use ChatGPT extensions only where you intentionally need a ChatGPT-specific feature.
