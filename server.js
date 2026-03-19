/**
 * server.js — Thin Express proxy for the HuggingFace Inference API
 *
 * Why this exists:
 *   Browsers block direct calls to APIs that don't include CORS headers
 *   (Access-Control-Allow-Origin). HuggingFace's inference endpoint is one
 *   of them. This proxy receives requests from the browser, forwards them
 *   to HuggingFace with the API token attached server-side, and returns
 *   the response. The token never touches the browser.
 *
 *   The new HuggingFace router (router.huggingface.co) uses an
 *   OpenAI-compatible /v1/chat/completions format.
 */

const express = require('express');
const cors    = require('cors');
const fetch   = require('node-fetch');
const path    = require('path');
const config  = require('./config.js');

const { hfToken, model } = config;

const app  = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// ── Proxy endpoint ──────────────────────────────────────────────────────────
app.post('/api/chat', async (req, res) => {
  const { messages } = req.body;

  if (!messages || !messages.length) {
    return res.status(400).json({ error: 'Missing "messages" field in request body.' });
  }

  try {
    const hfRes = await fetch(
      'https://router.huggingface.co/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          'Content-Type':  'application/json',
          'Authorization': `Bearer ${hfToken}`
        },
        body: JSON.stringify({
          model,
          messages,
          max_tokens: 512,
          temperature: 0.7
        })
      }
    );

    const data = await hfRes.json();

    if (!hfRes.ok) {
      console.error('HuggingFace error:', data);
      return res.status(hfRes.status).json(data);
    }

    res.json(data);

  } catch (err) {
    console.error('Proxy error:', err.message);
    res.status(500).json({ error: 'Proxy request failed: ' + err.message });
  }
});

app.listen(PORT, () => {
  console.log(`\n✦  AI Chat proxy running at http://localhost:${PORT}`);
  console.log(`   Model: ${model}`);
  console.log(`   Token: ${hfToken ? hfToken.slice(0, 8) + '...' : 'NOT SET'}\n`);
});
