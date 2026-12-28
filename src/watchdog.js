const { checkRequest } = require("./policy");

// This independent policy module is called before every agent action.
// Later iterations can move this into a separate OS process/service.
function authorize(body) {
  const decision = checkRequest(body);

  if (!decision.allowed) {
    console.warn("[WATCHDOG] BLOCKED:", decision.reason);
  } else {
    console.log("[WATCHDOG] Approved allowlisted action:", body.action);
  }

  return decision;
}

module.exports = { authorize };
