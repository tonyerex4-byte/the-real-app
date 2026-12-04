import { Link } from 'react-router-dom';
import { ArrowLeft, Download, FileArchive, Laptop, Smartphone, Server, CreditCard, ShieldCheck, Gauge } from 'lucide-react';
import { APP_DOWNLOAD_URL, APP_DOWNLOAD_NAME } from '@/lib/downloads';

const CURL_TEST = `curl https://YOUR-URL/api/chat -d '{"model":"llama3.1","messages":[{"role":"user","content":"hi"}]}'`;


const Section = ({ id, icon: Icon, title, children }) => (
  <section id={id} className="panel scroll-mt-6 p-5 sm:p-6">
    <h2 className="flex items-center gap-2.5 text-base font-semibold text-foreground">
      {Icon && <Icon className="h-5 w-5 text-primary" />} {title}
    </h2>
    <div className="mt-3 flex flex-col gap-2 text-sm leading-relaxed text-muted-foreground [&_a]:text-primary [&_a:hover]:underline [&_code]:rounded [&_code]:bg-primary/10 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[12px] [&_code]:text-foreground [&_li]:pl-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5">
      {children}
    </div>
  </section>
);

export default function Docs() {
  return (
    <div className="mx-auto min-h-screen w-full max-w-3xl px-4 py-8">
      <div className="mb-6 flex items-center gap-3">
        <Link to="/" className="inline-flex">
          <button className="rounded-lg border border-border p-2 text-muted-foreground hover:text-foreground" aria-label="Back"><ArrowLeft className="h-4 w-4" /></button>
        </Link>
        <h1 className="font-display text-xl font-bold tracking-wide">R3X Setup Guide</h1>
      </div>

      <nav className="panel mb-6 flex flex-wrap gap-x-4 gap-y-1 p-4 text-xs">
        {[
          ['#quickstart', 'Quick start'],
          ['#desktop', 'Desktop app'],
          ['#android', 'Android APK'],
          ['#deploy', 'Deployment'],
          ['#payments', 'Paystack'],
          ['#security', 'Security'],
          ['#limits', 'Usage limits'],
          ['#download', 'Download ZIP'],
          ['/guides', 'Guides & articles'],
          ['/faq', 'FAQ'],
        ].map(([href, label]) => (
          <a key={href} href={href} className="text-primary hover:underline">{label}</a>
        ))}
      </nav>

      <div className="flex flex-col gap-4">
        <Section id="quickstart" icon={Server} title="1. Quick start — connect Ollama (primary AI)">
          <p>R3X uses <a href="https://ollama.com" target="_blank" rel="noreferrer">Ollama</a>, a free and open-source AI server, as its primary provider. If you also set a <code>GEMINI_API_KEY</code>, Google Gemini answers next, and the platform's built-in cloud AI is the final fallback — so chat keeps working if your own server is offline.</p>
          <ol>
            <li>Install Ollama on your server or computer: <code>curl -fsSL https://ollama.com/install.sh | sh</code></li>
            <li>Pull a model: <code>ollama pull llama3.1</code> (or any model you prefer).</li>
            <li>Make sure Ollama is running: <code>ollama serve</code> (it usually starts automatically).</li>
            <li>Because the app runs in the cloud, expose your Ollama server over HTTPS — for example with a free <a href="https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/" target="_blank" rel="noreferrer">Cloudflare Tunnel</a>: <code>cloudflared tunnel --url http://localhost:11434</code>. Always protect a public endpoint (for example with a proxy requiring a bearer token, then set <code>OLLAMA_API_KEY</code>).</li>
            <li>In the app dashboard → Settings → environment variables, set <code>OLLAMA_BASE_URL</code> to your HTTPS URL (e.g. <code>https://my-ollama.example.com</code>) and optionally <code>OLLAMA_API_KEY</code>.</li>
            <li>Pick the model in the Admin → Operations tab (default <code>llama3.1</code>).</li>
          </ol>
          <p>Test it: <code>{CURL_TEST}</code> — you should get a JSON reply.</p>
        </Section>

        <Section id="desktop" icon={Laptop} title="2. Install as a desktop app (PWA)">
          <ol>
            <li>Publish the website (see Deployment below).</li>
            <li>Open the site in Chrome or Edge on your computer.</li>
            <li>Click the install icon in the address bar (or menu → "Install R3X Chat").</li>
            <li>R3X opens in its own window like a native desktop app, with the neon R3X icon in your dock/taskbar.</li>
          </ol>
        </Section>

        <Section id="android" icon={Smartphone} title="3. Make it an Android app (APK)">
          <p><strong>Ready app file:</strong> the Android app is already packaged — <a href={APP_DOWNLOAD_URL} download={APP_DOWNLOAD_NAME} className="text-primary hover:underline">download {APP_DOWNLOAD_NAME}</a> (allow "install unknown apps" on the phone).</p>
          <p><strong>Option A — PWABuilder (easiest, no coding):</strong></p>
          <ol>
            <li>Publish the site and copy its URL.</li>
            <li>Go to <a href="https://www.pwabuilder.com" target="_blank" rel="noreferrer">pwabuilder.com</a>, paste the URL, and press Start.</li>
            <li>Choose <strong>Android</strong> → configure package name (e.g. <code>com.yourname.r3xchat</code>) and app name → Generate.</li>
            <li>Download the ZIP — it contains a ready <code>app-release-signed.apk</code> you can share and install (allow "install unknown apps" on the phone), plus an <code>.aab</code> for the Google Play Store.</li>
          </ol>
          <p><strong>Option B — Capacitor (full control):</strong></p>
          <ol>
            <li>Download the project ZIP (below) and run <code>npm install</code>.</li>
            <li><code>npm install @capacitor/core @capacitor/cli @capacitor/android</code></li>
            <li>
              Download the ready <a href="/capacitor.config.json" download className="text-primary hover:underline">capacitor.config.json</a> and put it in the project root — it's already configured for R3X (app ID <code>com.rexai.chat</code>, live site <code>rexai.base44.app</code>).
            </li>
            <li><code>npm run build</code>, then <code>npx cap add android</code>, then <code>npx cap open android</code></li>
            <li>In Android Studio: <strong>Build → Build Bundle(s)/APK(s) → Build APK(s)</strong>. The APK lands in <code>android/app/build/outputs/apk/debug/</code>.</li>
          </ol>
          <p>For the Play Store, generate a signed release bundle (Build → Generate Signed Bundle / APK) with your own keystore.</p>
        </Section>

        <Section id="deploy" icon={Gauge} title="4. Website deployment">
          <ol>
            <li>Publish from the app dashboard (Publish button) — this gives you the live HTTPS URL and makes PWA install and payment redirects work.</li>
            <li>Optionally connect a custom domain in Domains settings.</li>
            <li>Free-tier friendly: the app platform handles hosting, HTTPS, and scaling; your only optional cost is the server running Ollama (which can run free on your own hardware).</li>
          </ol>
        </Section>

        <Section id="payments" icon={CreditCard} title="5. Flutterwave premium payments">
          <ol>
            <li>Create a Flutterwave account at <a href="https://dashboard.flutterwave.com" target="_blank" rel="noreferrer">dashboard.flutterwave.com</a>.</li>
            <li>Copy your <strong>Secret Key</strong> (Settings → API Keys) and set it as the <code>FLUTTERWAVE_SECRET_KEY</code> environment variable in the app dashboard. It stays server-side and is never exposed to the browser.</li>
            <li>Checkout is currently disabled: the /upgrade page lists the plans with a “Coming soon” button, and the payment function refuses new checkouts until it is re-enabled.</li>
            <li>After payment, the app verifies the transaction server-side with Flutterwave's verify API — browser parameters are never trusted, and a pass only activates once the amount and currency have been confirmed.</li>
            <li>Test with Flutterwave test keys first, then switch to live keys before accepting real payments. Current plan prices are always shown on the upgrade page.</li>
          </ol>
        </Section>

        <Section id="security" icon={ShieldCheck} title="6. Security & reliability">
          <ul>
            <li>All AI provider settings and payment keys live in server-side environment variables — never in the browser.</li>
            <li>Chat and Studio are open to everyone without an account; admin pages and writes check the admin role.</li>
            <li>Chats and creations stay in the visitor's browser; payment records are admin-only.</li>
            <li>Daily usage limits and message length caps are enforced server-side, not in the browser.</li>
            <li>If your Ollama server goes down, R3X automatically falls back to its built-in cloud AI so the product stays up.</li>
          </ul>
        </Section>

        <Section id="limits" icon={Gauge} title="7. Transparent usage limits">
          <ul>
            <li>Free accounts: 25 messages per day by default (adjustable by admins in Admin → Operations).</li>
            <li>The counter resets at midnight UTC; the chat shows exactly how many messages remain.</li>
            <li>Premium pass: ₦5,000 for unlimited messages for 90 days, activated only after server-side payment verification.</li>
          </ul>
        </Section>

        <Section id="download" icon={FileArchive} title="8. Download the complete project (ZIP)">
          <p>
            <a href={APP_DOWNLOAD_URL} download={APP_DOWNLOAD_NAME} className="btn-neon inline-flex px-5 py-2.5 text-sm">
              <Download className="mr-2 h-4 w-4" /> Download {APP_DOWNLOAD_NAME}
            </a>
          </p>
          <p className="mt-3">The ZIP contains the full source (React frontend, backend functions, entity schemas, PWA files, and this guide). To run it locally: <code>npm install</code> → <code>npm run dev</code>. For production, deploy through this app's dashboard or your own Vite host with the environment variables from sections 1 and 5.</p>
        </Section>
      </div>

      <p className="py-8 text-center text-xs text-muted-foreground">R3X Chat · Futuristic AI companion · Free & open-source first</p>
    </div>
  );
}