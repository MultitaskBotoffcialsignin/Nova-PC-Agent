const http = require("node:http");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { MAX_BODY_BYTES } = require("./policy");
const { authorize } = require("./watchdog");
const { runApprovedAction } = require("./agent");

function loadEnvFile() {
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;

  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index < 1) continue;
    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnvFile();

const TOKEN = process.env.NOVA_AGENT_TOKEN;
const HOST = process.env.NOVA_HOST || "127.0.0.1";
const PORT = Number(process.env.NOVA_PORT || 4317);

if (!TOKEN || TOKEN.length < 24 || TOKEN.includes("replace-with")) {
  console.error("Set a long, private NOVA_AGENT_TOKEN in your .env file first.");
  process.exit(1);
}

function safeEqual(a, b) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function send(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/health") {
    return send(res, 200, { ok: true, name: "Nova PC Agent", status: "local-only starter" });
  }

  if (req.method !== "POST" || req.url !== "/command") {
    return send(res, 404, { ok: false, message: "Not found." });
  }

  const auth = req.headers.authorization || "";
  if (!auth.startsWith("Bearer ") || !safeEqual(auth.slice(7), TOKEN)) {
    return send(res, 401, { ok: false, message: "Unauthorized." });
  }

  let raw = "";
  req.on("data", (chunk) => {
    raw += chunk;
    if (Buffer.byteLength(raw) > MAX_BODY_BYTES) {
      req.destroy();
    }
  });

  req.on("end", () => {
    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return send(res, 400, { ok: false, message: "Invalid JSON." });
    }

    const decision = authorize(body);
    if (!decision.allowed) {
      return send(res, 403, { ok: false, message: decision.reason });
    }

    const result = runApprovedAction(body);
    console.log("[AGENT]", new Date().toISOString(), body.action, body.app);
    return send(res, result.ok ? 200 : 400, result);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Nova PC Agent listening on http://${HOST}:${PORT}`);
  console.log("Only local connections are accepted. Approved actions: launch Notepad, Calculator, Paint.");
  console.log("Press Ctrl+C to stop the agent.");
});
