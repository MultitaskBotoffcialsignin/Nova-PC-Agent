const ALLOWED_ACTIONS = new Set(["launch"]);
const MAX_BODY_BYTES = 2048;

function checkRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { allowed: false, reason: "Request must be a JSON object." };
  }

  if (!ALLOWED_ACTIONS.has(body.action)) {
    return { allowed: false, reason: "Action is not on the safety allowlist." };
  }

  if (typeof body.app !== "string" || body.app.length > 40) {
    return { allowed: false, reason: "App name is missing or invalid." };
  }

  return { allowed: true };
}

module.exports = { checkRequest, MAX_BODY_BYTES };
