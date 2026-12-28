const { spawn } = require("node:child_process");
const apps = require("../config/allowed-apps.json");

function launchApp(appName) {
  const app = apps[appName];

  if (!app) {
    return { ok: false, message: "That app is not on the approved app list." };
  }

  // Use spawn with shell:false; never pass user text as a shell command.
  const child = spawn(app.command, app.args, {
    detached: true,
    stdio: "ignore",
    shell: false,
    windowsHide: false
  });

  child.on("error", (error) => {
    console.error("[AGENT] Launch error:", error.message);
  });

  child.unref();
  return { ok: true, message: "Launch request sent for " + appName + "." };
}

function runApprovedAction(body) {
  if (body.action === "launch") return launchApp(body.app);
  return { ok: false, message: "Unsupported action." };
}

module.exports = { runApprovedAction };
