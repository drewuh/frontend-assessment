# Luminary — AI Prompt Studio

A lightweight AI chat interface powered by the HuggingFace Inference API. Built with Vue 3 (CDN) and a thin Express proxy server.

---

## Features

- **Prompt input + submit** — Enter to send, Shift+Enter for newlines
- **HuggingFace Inference API** — Uses `Mistral-7B-Instruct` by default; swap any compatible model in `config.js`
- **Dynamic response rendering** — Animated typing indicator while awaiting response
- **Error handling** — API and network errors surface inline with clear messaging
- **Loading states** — Input and submit disabled during in-flight requests
- ✅ **Bonus: Chat history** — Full sidebar of past exchanges; click any to revisit
- ✅ **Bonus: Clear All** — Clears history with a confirmation modal
- **Multi-turn context** — Prior messages included in each request for coherent conversation

---

## Setup

**Step 1 — Get a free HuggingFace token**

Sign up at [huggingface.co](https://huggingface.co) (free, no credit card).
Go to **Settings → Access Tokens → New Token** (Read access is sufficient).

**Step 2 — Configure**

```bash
cp config.example.js config.js
```

Open `config.js` and replace `hf_your_token_here` with your token.

**Step 3 — Install dependencies**

```bash
npm install
```

**Step 4 — Run**

```bash
npm start
```

Then open **http://localhost:3000** in your browser.

---

## Why a proxy server?

Browsers enforce CORS (Cross-Origin Resource Sharing) — they block JavaScript from calling APIs that don't explicitly allow it. HuggingFace's Inference API doesn't include the required `Access-Control-Allow-Origin` header, so direct browser calls are blocked.

The Express server solves this two ways:
1. It calls HuggingFace server-side (no CORS restriction)
2. It keeps the API token out of the browser entirely

This is standard production architecture for any app that needs to call a third-party API from a frontend.

---

## Project Structure

```
.
├── index.html          # Frontend — Vue 3 SPA
├── server.js           # Express proxy — forwards requests to HuggingFace
├── config.example.js   # Token config template (safe to commit)
├── config.js           # Your actual token — gitignored, never committed
├── package.json
├── .gitignore
└── README.md
```

---

## Configuration

`config.js` (gitignored):

```js
const CONFIG = {
  hfToken: "hf_...",
  model: "mistralai/Mistral-7B-Instruct-v0.3"
};
```

**Alternative models:**
- `HuggingFaceH4/zephyr-7b-beta`
- `google/gemma-2-2b-it`

> **Note:** Free-tier models cold-start when idle. If you see a "model loading" message, wait ~20 seconds and retry.

---

## If I Had More Time

- Markdown rendering for AI responses (`marked.js`)
- Streaming responses via SSE
- Named/editable conversation titles
- Export conversation as `.md`
- Model selector UI
- `localStorage` opt-in for persistent history
