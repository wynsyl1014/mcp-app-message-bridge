export type ListenerHtmlOptions = {
  pluginHandle: string;
  syncIntervalMs?: number;
};

/**
 * A dependency-free MCP App View so the protocol core is easy to inspect.
 * Production UIs can use @modelcontextprotocol/ext-apps App/PostMessageTransport.
 */
export function buildListenerHtml(options: ListenerHtmlOptions): string {
  const pluginHandle = JSON.stringify(options.pluginHandle);
  const syncIntervalMs = Math.max(3000, options.syncIntervalMs ?? 12000);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>MCP Message Bridge</title>
<style>
  body{font-family:system-ui,sans-serif;margin:0;padding:12px;background:transparent;color:CanvasText}
  .card{border:1px solid color-mix(in srgb,CanvasText 18%,transparent);border-radius:14px;padding:14px}
  button{font:inherit;padding:8px 12px;border-radius:10px;border:1px solid color-mix(in srgb,CanvasText 20%,transparent);background:Canvas;cursor:pointer}
  .status{margin-top:10px;font-size:12px;opacity:.72}
</style>
</head>
<body>
<div class="card">
  <strong>Message Bridge</strong>
  <div style="margin-top:8px"><button id="toggle">Start listener</button></div>
  <div id="status" class="status">Mounted. Idle.</div>
</div>
<script>
(() => {
  const PLUGIN_HANDLE = ${pluginHandle};
  const SYNC_INTERVAL_MS = ${syncIntervalMs};
  const pending = new Map();
  let nextId = 1;
  let timer = 0;
  let listening = false;
  let inFlight = false;

  const statusEl = document.getElementById('status');
  const toggleEl = document.getElementById('toggle');

  function setStatus(text) { statusEl.textContent = text; }

  function request(method, params) {
    const id = nextId++;
    window.parent.postMessage({ jsonrpc: '2.0', id, method, params }, '*');
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      window.setTimeout(() => {
        const entry = pending.get(id);
        if (!entry) return;
        pending.delete(id);
        reject(new Error(method + ' timed out'));
      }, 18000);
    });
  }

  window.addEventListener('message', (event) => {
    if (event.source !== window.parent) return;
    const message = event.data;
    if (!message || message.jsonrpc !== '2.0') return;
    if (message.id === undefined || !pending.has(message.id)) return;
    const entry = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) entry.reject(new Error(message.error.message || 'host request failed'));
    else entry.resolve(message.result);
  }, { passive: true });

  async function callTool(name, args) {
    return request('tools/call', { name, arguments: args || {} });
  }

  function normalizeHandle(value) {
    const clean = String(value || '').trim();
    if (!clean) return '';
    return clean.startsWith('@') ? clean : '@' + clean;
  }

  function buildVisibleMessage(event) {
    const route = normalizeHandle(PLUGIN_HANDLE);
    return [route, String(event.visibleText || '').trim()].filter(Boolean).join('\\n\\n');
  }

  async function dispatch(event) {
    // Context first. This does not create a follow-up by itself.
    await request('ui/update-model-context', {
      content: [{ type: 'text', text: String(event.modelContext || '') }],
      structuredContent: {
        bridgeEvent: {
          eventId: String(event.id),
          kind: String(event.kind || ''),
          source: String(event.source || ''),
          createdAt: String(event.createdAt || ''),
          replyTarget: event.replyTarget || null
        }
      }
    });

    // Visible message second. This is the actual knock on the conversation door.
    await request('ui/message', {
      role: 'user',
      content: [{ type: 'text', text: buildVisibleMessage(event) }]
    });
  }

  async function syncOnce() {
    if (!listening || inFlight) return;
    inFlight = true;
    try {
      const result = await callTool('bridge_listener_sync', {});
      const event = result && result._meta && result._meta.event;
      if (!event) {
        setStatus('Listening. No pending event.');
        return;
      }

      try {
        setStatus('Dispatching ' + event.id + '…');
        await dispatch(event);
        await callTool('bridge_listener_delivered', { eventId: String(event.id) });
        setStatus('Delivered ' + event.id + '.');
      } catch (error) {
        await callTool('bridge_listener_release', { eventId: String(event.id) }).catch(() => {});
        throw error;
      }
    } catch (error) {
      setStatus('Bridge error: ' + (error && error.message ? error.message : String(error)));
    } finally {
      inFlight = false;
    }
  }

  function schedule() {
    window.clearInterval(timer);
    if (!listening) return;
    timer = window.setInterval(() => void syncOnce(), SYNC_INTERVAL_MS);
  }

  toggleEl.addEventListener('click', () => {
    listening = !listening;
    toggleEl.textContent = listening ? 'Stop listener' : 'Start listener';
    setStatus(listening ? 'Listening…' : 'Paused.');
    schedule();
    if (listening) void syncOnce();
  });

  // Deliberately no automatic sync on mount.
})();
</script>
</body>
</html>`;
}
