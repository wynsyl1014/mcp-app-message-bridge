# Architecture

## Scope

This repository defines a **message-entry bridge**, not an AI personality, memory system, scheduler, or notification product.

## Components

```text
┌──────────────────────────────────────────────┐
│ External channel                             │
│ PWA / web / native app / Telegram / Discord │
└──────────────────────┬───────────────────────┘
                       │ channel API / gateway
                       ▼
┌──────────────────────────────────────────────┐
│ Backend                                      │
│ authoritative events + routing + lifecycle  │
└──────────────────────┬───────────────────────┘
                       │ MCP tool call
                       ▼
┌──────────────────────────────────────────────┐
│ MCP Server                                   │
│ open listener / reserve / deliver / release │
└──────────────────────┬───────────────────────┘
                       │ UI resource + tool result
                       ▼
┌──────────────────────────────────────────────┐
│ MCP App View (sandboxed iframe)              │
│ listener / dispatcher                        │
└───────────────┬──────────────────────────────┘
                │
                ├── ui/update-model-context
                │      model-visible, chat-invisible
                │
                └── ui/message
                       visible user-role turn
                       ▼
┌──────────────────────────────────────────────┐
│ Chat Host / Official Conversation            │
│ model + normal MCP routing + conversation   │
└──────────────────────┬───────────────────────┘
                       │ optional outbound MCP tool
                       ▼
┌──────────────────────────────────────────────┐
│ Backend → external channel / Push            │
└──────────────────────────────────────────────┘
```

## Why the App UI is the bridge

A normal external web app can talk to its own backend, but it cannot simply append an ordinary user turn to an existing hosted AI conversation.

An MCP App View is different: it is rendered by the chat host and can use the MCP Apps View→Host methods, including:

- `ui/update-model-context`
- `ui/message`
- `tools/call`

That makes it a natural boundary object between the backend you control and the conversation you do not directly control.

## Message path

### Inbound chat

```text
external user message
→ gateway writes BridgeEvent
→ listener reserves BridgeEvent
→ View adds routing/event context
→ View sends visible message
→ AI processes normal turn
→ optional outbound tool mirrors reply
```

### Wake

```text
scheduler / condition / manual action
→ produces BridgeEvent(kind="wake")
→ SAME bridge path
→ conversation gets a real turn
→ continuity system decides what waking means
```

The bridge does not need to know whether the event came from a person, timer, queue, or external service.

## Boundary rule

Treat event production and event delivery as separate systems:

```text
[Policy / producers]
      ↓ BridgeEvent
[Message bridge]
      ↓ official turn
[AI continuity / behavior]
```

This separation is the main reason the architecture generalizes well.
