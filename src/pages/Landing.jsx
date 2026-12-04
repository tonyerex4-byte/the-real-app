import { Link, useNavigate } from 'react-router-dom';
import { MessageSquare, ShieldCheck, History, Sparkles, ArrowRight } from 'lucide-react';
import logoUrl from '@/assets/r3x-logo.png';
import FaqSection from '@/components/landing/FaqSection';
import PublicNav from '@/components/site/PublicNav';
import SiteFooter from '@/components/site/SiteFooter';
import GuideCard from '@/components/site/GuideCard';
import { GUIDES } from '@/content/guides';

const FEATURES = [
  { icon: MessageSquare, title: 'Ask anything', text: 'Ideas, explanations, writing, code — R3X answers naturally and accurately.' },
  { icon: History, title: 'Chats that follow you', text: 'Every conversation is saved, searchable, and synced across your devices.' },
  { icon: ShieldCheck, title: 'Private & secure', text: 'Server-side AI configuration. Your keys and provider settings stay protected.' },
  { icon: Sparkles, title: 'Premium pass', text: 'Free daily usage for everyone — or unlock unlimited messages with a pass.' },
];

export default function Landing() {
  const navigate = useNavigate();
  const featured = GUIDES.slice(0, 3);

  return (
    <div className="min-h-screen">
      <div className="relative flex flex-col items-center overflow-hidden px-4">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-[-220px] h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-primary/10 blur-[120px]" />
          <div className="absolute bottom-[-160px] left-[10%] h-[300px] w-[420px] rounded-full bg-accent/10 blur-[120px]" />
        </div>

        <main className="relative flex w-full max-w-3xl flex-1 flex-col items-center pt-14 sm:pt-20">
          <img src={logoUrl} alt="R3X Chat logo" className="logo-glow h-32 w-32 rounded-full object-cover animate-glow-pulse sm:h-40 sm:w-40" />

          <h1 className="font-display mt-8 text-3xl font-bold tracking-[0.2em] text-foreground sm:text-4xl">
            R3X <span className="text-primary text-glow-cyan">CHAT</span>
          </h1>
          <p className="mt-4 max-w-md text-center text-sm text-muted-foreground sm:text-base">
            Your futuristic AI companion. No account needed — just start chatting; your conversations stay on this device.
          </p>

          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
            <button onClick={() => navigate('/chat')} className="btn-neon text-base">
              Open R3X Chat <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <section className="panel mt-10 w-full p-6 sm:p-7">
            <h2 className="font-display text-lg font-bold tracking-wide text-foreground">What you get</h2>
            <div className="mt-5 grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-lg border border-border/60 bg-secondary/40 p-5 transition-colors hover:border-primary/40">
                  <Icon className="h-5 w-5 text-primary" />
                  <h3 className="mt-3 font-semibold text-foreground">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>
          </section>

          <FaqSection />

          <section className="panel mt-4 w-full p-6">
            <h2 className="font-display text-lg font-bold tracking-wide text-foreground">An assistant you can understand</h2>
            <div className="mt-3 flex flex-col gap-3 text-sm leading-relaxed text-muted-foreground">
              <p>
                R3X Chat is a conversational assistant for writing, learning and everyday problem solving. It keeps
                your conversations so you can continue where you left off, and it sits alongside a studio for making
                images, voice audio, short video and music from a written description.
              </p>
              <p>
                It is not a magic box. Behind it is a language model, and language models can be confidently wrong.
                That is why we publish practical guides explaining what these systems do well, where they fail, and
                what should never be pasted into a chat window — written by the team that runs the product.
              </p>
            </div>
            <Link to="/guides" className="mt-4 inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
              Read the guides <ArrowRight className="h-4 w-4" />
            </Link>
          </section>

          <section className="mt-10 w-full">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold tracking-wide text-foreground">From the learning centre</h2>
                <p className="mt-1 text-sm text-muted-foreground">Practical guides on prompting, study, work and privacy.</p>
              </div>
              <Link to="/guides" className="hidden whitespace-nowrap text-sm text-primary hover:underline sm:inline">
                All articles
              </Link>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((g) => (
                <GuideCard key={g.slug} guide={g} />
              ))}
            </div>
            <Link to="/guides" className="mt-5 inline-flex text-sm text-primary hover:underline sm:hidden">
              All articles
            </Link>
          </section>

          <div className="w-full pb-10 pt-8 text-center text-xs text-muted-foreground">
            More questions? Read the <Link to="/faq" className="text-primary hover:underline">full FAQ</Link> or{' '}
            <Link to="/contact" className="text-primary hover:underline">contact the team</Link>.
          </div>
        </main>
      </div>

      <PublicNav />
      <SiteFooter />
    </div>
  );
}