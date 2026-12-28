# Nova PC Agent

**Your PC. Your AI. Your Control.**

Nova PC Agent is an AI-powered Windows assistant project designed to carry out useful computer tasks from natural-language instructions, while keeping the user in control.

## Starter Features

- Local HTTP agent bound to `127.0.0.1` only
- Token-protected command endpoint
- Launch approved apps: Notepad, Calculator, and Paint
- Safety policy checks each request before the agent acts
- Simple health endpoint and console logging
- No arbitrary shell command execution

## Planned Features

- AI command interpretation
- Website navigation and web search
- File discovery and project creation
- Web control panel
- External assistant / plugin integration (relay scaffold added; not connected yet)
- A stronger watchdog running independently from the agent process

## Safety

The starter version is intentionally limited. It accepts only an allowlisted `launch` action and known app names, uses `spawn` with `shell: false`, and listens on localhost only. Do not expose the agent directly to the internet.

The current watchdog is a separate policy module in the codebase, but it is not yet an independent OS process or tamper-proof security service. A stronger independently running watchdog and user-controlled emergency disconnect are planned.

## Setup (Windows)

1. Install Node.js 20 or newer.
2. Download or clone this repository to your PC.
3. Copy `.env.example` to a new file named `.env`.
4. Put a long private random value in `NOVA_AGENT_TOKEN` in `.env` (at least 24 characters). Never publish `.env` or share the token.
5. Open Command Prompt in the project folder and run:

   ```bat
   npm run check
   npm start
   ```

The agent should report that it is listening on `http://127.0.0.1:4317`. Press `Ctrl+C` to stop it.

## Test the Health Endpoint

With the agent running, open this address in your browser:

`http://127.0.0.1:4317/health`

## Project Status

🚧 **Early starter scaffold.** Only the local, token-protected allowlisted app-launch feature is implemented. AI, browser control, website UI, and a truly independent watchdog are not implemented yet. A Cloudflare relay queue scaffold is in `relay/`, but the PC polling client and assistant/plugin integration are not implemented; do not deploy it as a finished remote-control system.

## Vision

Build a helpful PC assistant that can automate everyday tasks without giving up the user's control or safety.

---

**Nova PC Agent — Your PC. Your AI. Your Control.**
