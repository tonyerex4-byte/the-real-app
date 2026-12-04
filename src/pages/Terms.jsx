import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const SECTIONS = [
  {
    title: '1. The service',
    body: [
      'R3X Chat provides an AI assistant for conversation, plus an AI Media Studio for generating images, video, voice and music. Features are provided "as is" and may evolve over time.',
    ],
  },
  {
    title: '2. Using R3X',
    body: [
      'No account is needed to chat or create media. Your chats and creations are saved in your browser on your device, so anyone with access to that device can read them.',
      'You must be at least 13 years old to use R3X.',
    ],
  },
  {
    title: '3. Acceptable use',
    body: [
      'Do not use R3X to create or share unlawful, harmful, deceptive, harassing, or infringing content; to attempt to breach the service or other users\u2019 accounts; or to bypass the free usage limits or premium gating.',
      'We may restrict or terminate access for anyone who violates these rules.',
    ],
  },
  {
    title: '4. Free usage and premium passes',
    body: [
      'Free use includes a daily message allowance set by the operator. Premium passes (3 months, 1 year, or lifetime) remove that limit and unlock premium Studio features.',
      'Premium passes are one-time purchases processed by Paystack. Access begins once the payment is verified. Prices are shown before checkout.',
      'If a payment cannot be verified, the premium pass is not activated and no charge applies to R3X. Refunds are handled by the operator on a case-by-case basis; contact the support address on the site.',
    ],
  },
  {
    title: '5. AI-generated content',
    body: [
      'AI responses and generated media may be inaccurate or incomplete. Treat them as suggestions, not professional advice, and review anything important before relying on it.',
      'You are responsible for how you use generated content, including checking the rules that apply to your own use case.',
    ],
  },
  {
    title: '6. Intellectual property',
    body: [
      'The R3X name, design and code are the property of the operator. You keep responsibility for the content you input, and the generated outputs are for your use in line with the underlying AI providers\u2019 terms.',
    ],
  },
  {
    title: '7. Availability and changes',
    body: [
      'We aim for reliable service but do not guarantee uninterrupted availability. Features, limits and pricing may change; significant changes will be announced in the app or on this page.',
    ],
  },
  {
    title: '8. Contact',
    body: [
      'Questions about these terms can be sent to the operator contact address shown on the site.',
    ],
  },
];

export default function Terms() {
  return (
    <div className="mx-auto min-h-screen w-full max-w-3xl px-4 py-10">
      <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to home
      </Link>
      <h1 className="font-display mt-4 text-2xl font-bold tracking-wide">Terms of Service</h1>
      <p className="mt-1 text-xs text-muted-foreground">Version 1.1 — November 2026</p>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        By using R3X Chat, you agree to these terms. They cover the website, the installed web app, and the Android app.
      </p>
      <div className="mt-8 flex flex-col gap-6">
        {SECTIONS.map((s) => (
          <section key={s.title} className="panel p-5">
            <h2 className="font-semibold text-foreground">{s.title}</h2>
            {s.body.map((p, i) => (
              <p key={i} className="mt-2 text-sm leading-relaxed text-muted-foreground">{p}</p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}