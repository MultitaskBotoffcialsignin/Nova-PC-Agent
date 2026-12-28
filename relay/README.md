# Nova PC Agent Relay (starter)

This folder contains a Cloudflare Worker + Durable Object queue. It is a separate relay service; it does not expose the PC's localhost HTTP server.

## Security model

- The PC will make outbound HTTPS requests to this relay.
- The assistant-facing API and PC-facing API use two different secrets.
- The relay accepts only `launch` for `notepad`, `calculator`, or `paint`.
- No shell commands, arbitrary executable paths, file access, or browser control are accepted.
- The local `NOVA_AGENT_TOKEN` is not used by this relay and must never be uploaded here.
- The relay is not connected to the ChatGPT plugin yet. The device polling client and plugin-side API integration are separate next steps.

## Deploy prerequisites

1. A Cloudflare account with Workers and Durable Objects available.
2. Wrangler installed and authenticated on the developer machine.
3. Two newly generated, unrelated secrets (at least 32 random characters each):
   - `ASSISTANT_API_KEY`
   - `DEVICE_API_KEY`

Never reuse `NOVA_AGENT_TOKEN` for either secret. Set them as Worker secrets, not in source files or GitHub.

## Deploy

From this folder:

```sh
npx wrangler secret put ASSISTANT_API_KEY
npx wrangler secret put DEVICE_API_KEY
npx wrangler deploy
```

## API outline

- `POST /v1/commands` — assistant credential; JSON body must be `{"action":"launch","app":"notepad"}` (or another approved app).
- `GET /v1/commands/{commandId}` — assistant credential; check command status/result.
- `POST /v1/device/claim` — device credential; claims one queued command.
- `POST /v1/device/result` — device credential; submits a result with `id`, `ok`, and optional `message`.

This is an initial queue scaffold, not a finished end-to-end integration. Do not deploy or connect it to a live PC until the PC polling client, request timeouts, and plugin-side authentication are implemented and tested.
