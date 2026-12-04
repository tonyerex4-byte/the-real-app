# R3X Chat

A professional, futuristic AI companion web app — neon-branded chat with history, daily free usage limits, a ₦5,000 / 3-month premium pass (Flutterwave with server-side verification), admin operations area, PWA install support, and full setup documentation.

## Quick start (local)

```bash
npm install
npm run dev
```

## Connect Ollama (primary AI provider)

R3X uses free, open-source [Ollama](https://ollama.com) as its primary AI. A built-in cloud fallback keeps chat working when Ollama is unreachable.

1. Install Ollama: `curl -fsSL https://ollama.com/install.sh | sh`
2. Pull a model: `ollama pull llama3.1`
3. Ensure it runs: `ollama serve`
4. Expose it over HTTPS for the cloud app (e.g. a free Cloudflare Tunnel):
   `cloudflared tunnel --url http://localhost:11434`
   Protect the public endpoint (e.g. proxy requiring a bearer token → set `OLLAMA_API_KEY`).
5. Set environment variables (server-side secrets, never in the browser):
   - `OLLAMA_BASE_URL` — your HTTPS Ollama URL, e.g. `https://my-ollama.example.com`
   - `OLLAMA_API_KEY` — optional bearer token if your endpoint requires auth
6. Choose the model in the app's Admin → Operations tab (default `llama3.1`).

## Premium payments (Flutterwave)

- Create an account at dashboard.flutterwave.com → Settings → API → copy the **Secret Key**.
- Set `FLUTTERWAVE_SECRET_KEY` as a server-side environment variable.
- Users buy the premium pass at `/upgrade` (₦5,000, 3 months unlimited).
- Payments are verified **server-side** via Flutterwave's verify API — the browser's status parameter is never trusted. Only verified ≥ ₦5,000 NGN payments activate the 90-day pass.
- Test with Flutterwave test keys first, then switch to live keys.

## Google AdSense

- Publish the site, apply at adsense.google.com.
- Once approved, paste your script tag into `index.html` at the marked
  **GOOGLE ADSENSE INTEGRATION POINT** comment.
- Manage the publisher ID and enable/disable switch in Admin → Operations.

## Deployment & Android app

- Publish from the app dashboard for your live HTTPS URL (PWA install, payment redirects, and AdSense all depend on it).
- **Desktop app:** Chrome/Edge → Install R3X Chat (PWA).
- **Android APK:** PWABuilder (paste your live URL → Android → download signed APK/AAB) or Capacitor:
  1. `npm install @capacitor/core @capacitor/cli @capacitor/android`
  2. `npx cap init "R3X Chat" com.yourname.r3xchat --web-dir=dist`
  3. In `capacitor.config.json`: `{ "server": { "url": "https://YOUR-APP-URL" } }`
  4. `npm run build && npx cap add android && npx cap open android`
  5. Android Studio → Build → Build Bundle(s)/APK(s) → Build APK(s).

## Security

- All AI and payment credentials live in server-side environment variables.
- Sign-in is enforced app-wide; admin pages verify the admin role server-side and client-side.
- Row-level security keeps each user's chats and payment records private.
- Daily usage limits and message length caps are enforced server-side.

## Usage limits

- Free accounts: 25 messages/day by default (admin-adjustable), reset at midnight UTC.
- Premium: ₦5,000 for unlimited messages for 90 days.

The in-app Setup Guide (`/docs`) mirrors this documentation.