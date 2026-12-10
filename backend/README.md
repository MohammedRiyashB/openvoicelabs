# OpenVoiceLabs API

Node.js 20 + Express backend for Render.

## Routes

- `GET /api/health` — service and integration readiness.
- `POST /api/v1/agents/session` — creates an authenticated text-agent session.
- `POST /api/v1/agents/chat` — authenticated OpenRouter chat completion.

Protected routes require a Firebase ID token in `Authorization: Bearer <token>`. Firebase Admin verifies tokens. Provider secrets stay in Render environment variables and must never be placed in frontend JavaScript.

## Render environment variables

- `FIREBASE_SERVICE_ACCOUNT_JSON`: complete Firebase service-account JSON as one JSON value. Generate it in Firebase Console → Project settings → Service accounts. Keep it private.
- `OPENROUTER_API_KEY`: OpenRouter API key.
- `OPENROUTER_MODEL`: model/router ID enabled in your OpenRouter account (default: `openrouter/free`).
- `ALLOWED_ORIGINS`: comma-separated frontend origins.

## Local development

```sh
npm install
cp .env.example .env
npm run dev
```

This first milestone provides authenticated text-agent sessions and LLM replies. It does not yet provide live microphone streaming, speech-to-text, text-to-speech, WebSocket/WebRTC transport, billing, or persistent agent storage. Those require provider-specific integrations and will be added as separately tested milestones.
