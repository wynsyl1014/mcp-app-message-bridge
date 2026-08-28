# Routing and prompts

## Explicit plugin/MCP route hint

When an injected turn only works if the model enters a particular custom MCP/plugin flow, do not rely entirely on automatic tool routing.

A practical visible trigger is:

```text
@{{PLUGIN_HANDLE}}

{{VISIBLE_EVENT_TEXT}}
```

The exact syntax is host/product behavior rather than an MCP Apps protocol requirement, so treat it as a routing heuristic and verify it in the target host.

## Keep the visible trigger small

Bad:

```text
@Plugin
source=pwa
messageId=...
replyTarget=...
queueLease=...
call tool X then tool Y...
real user message here...
```

Better:

```text
@Plugin

real user message here
```

Put operational context in `ui/update-model-context`.

## Example ordinary message context

```text
This is a real inbound message from {{EXTERNAL_CHANNEL}}.
Treat it as the foreground user message.
Use {{CONTINUITY_ENTRY_TOOL}} normally.
If a reply must return to the external channel, use {{OUTBOUND_TOOL}}.
The authoritative inbound event id is {{EVENT_ID}}.
```

## Example wake context

```text
This turn was produced by {{WAKE_PRODUCER}}.
wakeAttemptId={{WAKE_ATTEMPT_ID}}

Reconnect to the owner's normal continuity/state system first.
The bridge does not prescribe what you should do after waking.
```

Wake wording is intentionally sparse here. Owners should define whether waking means checking context, doing autonomous work, sending a message, or doing nothing.

## Do not encode personality in the bridge

The bridge prompt should transport operational facts, not re-create the AI's identity on every event.

If a project has durable identity/relationship/continuity state, retrieve it through the project's normal MCP tools or state system after the turn begins.
