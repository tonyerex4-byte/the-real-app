import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const SECTIONS = [
  {
    title: '1. What R3X Chat is',
    body: [
      'R3X Chat is an AI companion web application that lets you ask questions and generate content (text, images, video, voice and music) using a combination of hosted AI services and the app owner\u2019s own AI infrastructure.',
      'You use R3X through a web browser or an installed mobile/desktop app. Your chats and generated media are saved in your browser on your own device — there is no account to create, and we do not receive a copy of them.',
    ],
  },
  {
    title: '2. Information we collect',
    body: [
      'We do not ask for a name, email address or password to use R3X. No account is created.',
      'Chats and generated media: saved in your browser storage on your device. They are not stored on our servers.',
      'Messages you send are transmitted to the AI provider configured for R3X so that a reply can be generated.',
      'Premium payment records: when you purchase a premium pass, we store your payment reference, plan, amount and activation date. Payments are processed by Paystack; your card details never reach R3X servers.',
      'Usage counter: a daily count of messages sent, kept in your browser, used to apply the free usage limit and to show your remaining allowance.',
    ],
  },
  {
    title: '3. How your information is used',
    body: [
      'To operate the service: delivering AI responses and managing any premium access you have purchased.',
      'To enforce fair use: applying the daily free message limit and preventing abuse of the service.',
      'We do not sell your personal information to third parties.',
    ],
  },
  {
    title: '4. AI providers',
    body: [
      'When you send a message, its content is transmitted to the AI provider configured for R3X in order to generate a response. Prompts and generated media in R3X Studio are likewise processed by the relevant AI generation service.',
      'Do not share confidential or personal information in chats you would not want processed by an AI service.',
    ],
  },
  {
    title: '5. Data retention and your choices',
    body: [
      'Chats and generated media stay in your browser until you delete them or clear your browser data. Deleting a chat, or using “Clear chat history” in settings, removes it from this device.',
      'Because no account is created, there is no account record for us to hold or delete.',
    ],
  },
  {
    title: '6. Children',
    body: [
      'R3X is not directed at children under 13. If you believe a child is using the service, contact us and we will help.',
    ],
  },
  {
    title: '7. Changes to this policy',
    body: [
      'We may update this privacy policy as the service evolves. Material changes will be reflected on this page with an updated version date.',
    ],
  },
];

export default function Privacy() {
  return (
    <div className="mx-auto min-h-screen w-full max-w-3xl px-4 py-10">
      <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to home
      </Link>
      <h1 className="font-display mt-4 text-2xl font-bold tracking-wide">Privacy Policy</h1>
      <p className="mt-1 text-xs text-muted-foreground">Version 1.1 — November 2026</p>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        This policy explains what information R3X Chat collects, how it is used, and the choices you have. It applies to the website, the installed web app, and the Android app.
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