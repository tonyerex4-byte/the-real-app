import { Link } from 'react-router-dom';

const FAQS = [
  {
    q: 'What can I ask R3X?',
    a: 'Anything you would ask a knowledgeable assistant: explanations of a topic, help drafting emails or essays, code debugging, study plans, business ideas, summaries of your own notes. R3X remembers each conversation, so you can follow up and refine answers over time.',
  },
  {
    q: 'How much does R3X cost?',
    a: 'The free tier gives every user a daily message allowance — no card required. If you need more, a one-time premium pass removes the message limit: ₦5,000 for 3 months, ₦50,000 for 1 year, or ₦500,000 for lifetime access. Premium also unlocks video and music generation in the Studio.',
  },
  {
    q: 'What is R3X Studio?',
    a: 'A creative workspace alongside the chat. It generates images from a text prompt, converts written scripts into natural-sounding voice audio, and — for premium users — turns descriptions into short videos and musical patterns with tempo and key controls.',
  },
  {
    q: 'Do my chats and generated files stay private?',
    a: 'Your chats and generated media are saved in your own browser on your device — there is no account and no shared library. You can delete any chat at any time, and clearing your browser data removes everything. See the privacy policy for the full picture.',
  },
  {
    q: 'Can I install R3X as an app?',
    a: 'Yes. On a desktop browser, use the install icon in the address bar to add R3X as a standalone app. On Android, you can install it from the browser or download the packaged APK linked in the setup guide.',
  },
  {
    q: 'How do I pay for the premium pass?',
    a: 'Payments run through Paystack, which accepts Nigerian cards, bank transfer and USSD. Pick a plan on the upgrade page, pay securely, and the pass activates automatically once the payment is verified.',
  },
];

export default function FaqSection() {
  return (
    <section className="mt-16 w-full">
      <h2 className="font-display text-lg font-bold tracking-wide text-foreground">Frequently asked questions</h2>
      <p className="mt-1 text-sm text-muted-foreground">Everything you need to know before you start chatting.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {FAQS.map((f) => (
          <div key={f.q} className="panel p-5">
            <h3 className="font-semibold text-foreground">{f.q}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        More detail in the <Link to="/privacy" className="text-primary hover:underline">privacy policy</Link> and{' '}
        <Link to="/terms" className="text-primary hover:underline">terms of service</Link>.
      </p>
    </section>
  );
}