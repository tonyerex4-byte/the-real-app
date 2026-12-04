import { Link } from 'react-router-dom';
import PublicNav from '@/components/site/PublicNav';
import SiteFooter from '@/components/site/SiteFooter';

const GROUPS = [
  {
    title: 'Using R3X',
    items: [
      {
        q: 'What is R3X Chat?',
        a: 'A web app with three parts: a conversational AI assistant, a creative studio for images, voice, video and music, and a library of plain-language guides about using AI well. It runs in the browser and installs as an app on desktop and Android.',
      },
      {
        q: 'Do I need an account?',
        a: 'No. Open R3X Chat and start typing — there is no sign-up, no email address and no password. Your conversations and creations are saved in this browser on your device.',
      },
      {
        q: 'Which AI model answers my questions?',
        a: 'That is decided by whoever operates the deployment. R3X supports a self-hosted open-source model through Ollama, a hosted Google Gemini model, and the platform default as a final fallback. The model is never configured in the browser.',
      },
      {
        q: 'Can I use it offline?',
        a: 'The interface loads without a connection if it has been visited before, but generating new answers requires the network. If the connection drops, the app shows a branded offline screen and clears it automatically when you reconnect.',
      },
      {
        q: 'What happens if the AI provider is down?',
        a: 'The request falls through to the next configured provider so the chat keeps working. If every provider is unavailable, you will see an error rather than a fabricated answer.',
      },
    ],
  },
  {
    title: 'Plans and payments',
    items: [
      {
        q: 'Is there a free tier?',
        a: 'Yes. Everyone gets a daily message allowance — 25 messages per day by default — with no card and no account. The chat shows how many messages remain and the counter resets at midnight UTC.',
      },
      {
        q: 'What does premium include?',
        a: 'A premium pass removes the daily message limit and unlocks the video and music tools in the Studio. Plans are three months, one year and lifetime; the current prices are listed on the upgrade page.',
      },
      {
        q: 'Can I buy a premium pass right now?',
        a: 'Not yet — premium passes are coming soon. Checkout is paused, so the upgrade page shows the plans with a “Coming soon” button and no payment can be taken. Your free daily messages keep working in the meantime.',
      },
      {
        q: 'Can I get a refund?',
        a: 'Refund requests are handled case by case within the terms of service. Contact us with the transaction reference and we will review it.',
      },
    ],
  },
  {
    title: 'Privacy and safety',
    items: [
      {
        q: 'Are my conversations private?',
        a: 'They are stored in your own browser, on your device. They are not uploaded to a shared library, and nobody else using R3X can read them — but anyone with access to this device and browser profile can.',
      },
      {
        q: 'What should I never paste into the chat?',
        a: 'Passwords, card numbers, one-time codes, identity documents, medical records, other people’s personal data and anything under an NDA. Our guide on what happens to what you type explains how to describe a sensitive problem without pasting it.',
      },
      {
        q: 'Can I delete my data?',
        a: 'Yes. Delete any conversation from the chat history, or clear everything from the settings page. Clearing your browser data also removes everything R3X saved on this device.',
      },
      {
        q: 'Is the AI always right?',
        a: 'No. These systems can produce confident, well-written answers that are wrong. Check names, numbers, dates and citations before relying on them, and do not use the assistant as the final authority on medical, legal or financial matters.',
      },
    ],
  },
];

export default function Faq() {
  return (
    <div className="min-h-screen">
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <h1 className="font-display text-2xl font-bold tracking-wide sm:text-3xl">
          Frequently asked <span className="text-primary">questions</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Straight answers about the product, what it costs, and how your information is handled. If your
          question is not here, the contact page reaches the team directly.
        </p>

        <div className="mt-8 flex flex-col gap-8">
          {GROUPS.map((group) => (
            <section key={group.title}>
              <h2 className="font-display text-sm font-bold uppercase tracking-[0.18em] text-muted-foreground">
                {group.title}
              </h2>
              <div className="mt-3 flex flex-col gap-3">
                {group.items.map((item) => (
                  <div key={item.q} className="panel p-5">
                    <h3 className="font-semibold text-foreground">{item.q}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="panel mt-10 flex flex-col items-start gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">Still stuck, or found something wrong on this page?</p>
          <Link to="/contact" className="btn-neon text-sm">Contact us</Link>
        </div>
      </main>

      <PublicNav />
      <SiteFooter />
    </div>
  );
}