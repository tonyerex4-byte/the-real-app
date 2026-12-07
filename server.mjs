import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const dist = join(root, 'dist');
const port = Number(process.env.PORT || 3000);
const model = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';
const apiKey = process.env.GEMINI_API_KEY;
const geminiBase = (process.env.GEMINI_API_BASE_URL || 'https://generativelanguage.googleapis.com').replace(/\/$/, '');
const maxBodyBytes = 32 * 1024;
const windowMs = 60_000;
const maxRequests = 30;
const clients = new Map();

function send(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body));
}

function allowed(ip) {
  const now = Date.now();
  const recent = (clients.get(ip) || []).filter((time) => now - time < windowMs);
  if (recent.length >= maxRequests) return false;
  recent.push(now);
  clients.set(ip, recent);
  return true;
}

function geminiContents(messages) {
  return (Array.isArray(messages) ? messages : [])
    .filter((message) => message && typeof message.content === 'string' && message.content.trim())
    .slice(-20)
    .map((message) => ({
      role: message.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: message.content.slice(0, 8000) }],
    }));
}

async function chat(req, res) {
  if (!apiKey) return send(res, 503, { error: 'Chat is not configured on the server.' });
  if (!allowed(req.socket.remoteAddress || 'unknown')) return send(res, 429, { error: 'Too many requests. Try again shortly.' });

  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (Buffer.byteLength(raw) > maxBodyBytes) return send(res, 413, { error: 'Request is too large.' });
  }

  try {
    const input = JSON.parse(raw || '{}');
    const contents = geminiContents(input.messages || input.history);
    if (!contents.length) return send(res, 400, { error: 'A message is required.' });

    const upstream = `${geminiBase}/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(upstream, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ contents }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return send(res, 502, { error: 'The AI provider rejected the request.' });

    const reply = data?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('')?.trim();
    if (!reply) return send(res, 502, { error: 'The AI provider returned no reply.' });
    return send(res, 200, { reply, model });
  } catch {
    return send(res, 400, { error: 'Invalid chat request.' });
  }
}

async function staticFile(pathname) {
  const clean = pathname === '/' ? '/index.html' : pathname;
  const file = normalize(join(dist, clean));
  if (!file.startsWith(dist)) return null;
  try { return await readFile(file); } catch { return null; }
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/api/chat') return chat(req, res);
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'Method not allowed.' });
  const file = await staticFile(new URL(req.url, 'http://localhost').pathname);
  if (file) {
    const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8' }[extname(req.url)] || 'application/octet-stream';
    res.writeHead(200, { 'content-type': type });
    return req.method === 'HEAD' ? res.end() : res.end(file);
  }
  const fallback = await staticFile('/index.html');
  if (fallback) { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return res.end(fallback); }
  return send(res, 404, { error: 'Not found.' });
});

server.listen(port, '0.0.0.0', () => console.log(`R3X server listening on ${port}`));
