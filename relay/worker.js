const APPROVED_APPS = new Set(["notepad", "calculator", "paint"]);
const MAX_QUEUE = 50;

function bearerMatches(request, expected) {
  const supplied = request.headers.get("Authorization") || "";
  const prefix = "Bearer ";
  if (!expected || !supplied.startsWith(prefix)) return false;
  const a = supplied.slice(prefix.length);
  if (a.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const assistantRoute = url.pathname === "/v1/commands" ||
      url.pathname.startsWith("/v1/commands/");
    const deviceRoute = url.pathname.startsWith("/v1/device/");

    if (!assistantRoute && !deviceRoute) return json({ ok: false, error: "Not found." }, 404);
    if (assistantRoute && !bearerMatches(request, env.ASSISTANT_API_KEY)) {
      return json({ ok: false, error: "Unauthorized." }, 401);
    }
    if (deviceRoute && !bearerMatches(request, env.DEVICE_API_KEY)) {
      return json({ ok: false, error: "Unauthorized." }, 401);
    }

    const id = env.COMMAND_QUEUE.idFromName("nova-single-device");
    return env.COMMAND_QUEUE.get(id).fetch(request);
  }
};

export class CommandQueue {
  constructor(state) {
    this.state = state;
  }

  async fetch(request) {
    const url = new URL(request.url);

    if (request.method === "POST" && url.pathname === "/v1/commands") {
      let body;
      try { body = await request.json(); } catch { return json({ ok: false, error: "Invalid JSON." }, 400); }
      if (!body || body.action !== "launch" || !APPROVED_APPS.has(body.app)) {
        return json({ ok: false, error: "Only approved app launches are accepted." }, 403);
      }

      const queue = await this.state.storage.get("queue") || [];
      if (queue.length >= MAX_QUEUE) return json({ ok: false, error: "Queue is full." }, 429);

      const command = {
        id: crypto.randomUUID(),
        action: "launch",
        app: body.app,
        status: "queued",
        createdAt: new Date().toISOString()
      };
      queue.push(command);
      await this.state.storage.put("queue", queue);
      return json({ ok: true, commandId: command.id, status: command.status }, 202);
    }

    if (request.method === "GET" && url.pathname.startsWith("/v1/commands/")) {
      const commandId = url.pathname.split("/").pop();
      const queue = await this.state.storage.get("queue") || [];
      const command = queue.find(item => item.id === commandId);
      if (!command) return json({ ok: false, error: "Command not found." }, 404);
      return json({ ok: true, command });
    }

    if (request.method === "POST" && url.pathname === "/v1/device/claim") {
      const queue = await this.state.storage.get("queue") || [];
      const now = Date.now();
      const command = queue.find(item =>
        item.status === "queued" ||
        (item.status === "claimed" && item.claimedAt && now - item.claimedAt > 30000)
      );
      if (!command) return json({ ok: true, command: null });

      command.status = "claimed";
      command.claimedAt = now;
      await this.state.storage.put("queue", queue);
      return json({ ok: true, command: { id: command.id, action: command.action, app: command.app } });
    }

    if (request.method === "POST" && url.pathname === "/v1/device/result") {
      let body;
      try { body = await request.json(); } catch { return json({ ok: false, error: "Invalid JSON." }, 400); }
      if (!body || typeof body.id !== "string" || typeof body.ok !== "boolean") {
        return json({ ok: false, error: "Invalid result." }, 400);
      }

      const queue = await this.state.storage.get("queue") || [];
      const command = queue.find(item => item.id === body.id);
      if (!command || command.status !== "claimed") return json({ ok: false, error: "Unknown or unclaimed command." }, 404);

      command.status = "completed";
      command.result = { ok: body.ok, message: typeof body.message === "string" ? body.message.slice(0, 160) : "" };
      command.completedAt = new Date().toISOString();
      await this.state.storage.put("queue", queue);
      return json({ ok: true });
    }

    return json({ ok: false, error: "Not found." }, 404);
  }
}
