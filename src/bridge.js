
const ALLOWED_APPS = ["notepad", "calculator", "paint"];

const BASE_URL = "http://127.0.0.1:4317";

function getToken() {
  const token = process.env.NOVA_AGENT_TOKEN;

  if (!token || token.length < 24) {
    throw new Error("Nova agent token is missing.");
  }

  return token;
}

async function healthCheck() {
  const response = await fetch(`${BASE_URL}/health`);

  return response.json();
}

async function launchApp(app) {
  if (!ALLOWED_APPS.includes(app)) {
    return {
      ok: false,
      message: "App is not approved."
    };
  }

  const response = await fetch(`${BASE_URL}/command`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${getToken()}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      action: "launch",
      app
    })
  });

  return response.json();
}

module.exports = {
  healthCheck,
  launchApp
};
