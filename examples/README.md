# Example adaptations

These are design sketches, not complete deployments.

## PWA / custom web frontend

```text
PWA POST /api/chat
→ backend inserts BridgeEvent(kind="chat")
→ listener reserves it
→ official conversation turn
→ AI calls send_external_reply(replyTo, content)
→ backend stores reply + optional Web Push
```

The PWA is only one possible ingress.

## Telegram

```text
Telegram Bot webhook
→ gateway maps update.message to BridgeEvent
→ same backend/listener bridge
→ outbound MCP tool calls Telegram sendMessage
```

## Discord

```text
Discord bot/event handler
→ gateway maps message to BridgeEvent
→ same backend/listener bridge
→ outbound MCP tool posts reply to bound channel/thread
```

## Wake scheduler

```text
cron / scheduler / condition evaluator
→ creates BridgeEvent(kind="wake")
→ same bridge
```

The scheduler should not know how `ui/message` works. The listener should not know why the scheduler decided to wake the AI.
