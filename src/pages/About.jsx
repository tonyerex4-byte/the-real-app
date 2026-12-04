import { Link } from 'react-router-dom';
import { Cpu, Palette, ShieldCheck, RefreshCw, Users, MessageSquare } from 'lucide-react';
import PublicNav from '@/components/site/PublicNav';
import SiteFooter from '@/components/site/SiteFooter';

const PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: 'Privacy is the default, not a setting',
    text: 'Conversations stay on the device they were written on, in the visitor’s own browser. Provider keys and payment credentials live on the server, never in the browser. We publish what is stored rather than hiding it in a policy.',
  },
  {
    icon: Cpu,
    title: 'Choose your model deliberately',
    text: 'R3X can answer through a self-hosted open-source model, a hosted Gemini model, or the platform default. Model choice is an operational decision, so it stays with the operator rather than being buried in a client.',
  },
  {
    icon: Palette,
    title: 'Creation belongs next to conversation',
    text: 'Chat is where you think; the Studio is where you make. Images, voice, video and music are saved beside your chats on the same device, with no account to set up first.',
  },
  {
    icon: MessageSquare,
    title: 'Plain language over jargon',
    text: 'Our guides explain how these systems actually behave — including where they fail — so people can use them without either worshipping or fearing them.',
  },
];

export default function About() {
  return (
    <div className="min-h-screen">
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <h1 className="font-display text-2xl font-bold tracking-wide sm:text-3xl">
          About <span className="text-primary">R3X Chat</span>
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          R3X Chat is an independent AI assistant built around a simple belief: people should be able to use
          modern AI tools without handing over more than they intended, and without being told that the tools
          are magic.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          The product is a conversation space, a creative studio and a set of plain-language guides. This page
          explains what it does, how it is operated, and how the written material on the site is maintained.
        </p>

        <section className="mt-10">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.18em] text-muted-foreground">
            What the product does
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {PRINCIPLES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="panel p-5">
                <Icon className="h-5 w-5 text-primary" />
                <h3 className="mt-3 font-semibold text-foreground">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="panel mt-8 p-6">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.18em] text-muted-foreground">
            Our editorial standards
          </h2>
          <div className="mt-4 flex flex-col gap-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              <strong className="text-foreground">Written by the people who build it.</strong> Every article in
              the learning centre is drafted by the team that operates R3X, based on how the product actually
              behaves — not assembled from press releases.
            </p>
            <p>
              <strong className="text-foreground">Reviewed on a schedule.</strong> Each guide carries a
              &ldquo;reviewed&rdquo; date. Material covering model behaviour, pricing or data handling is
              re-read when those things change, and at minimum every quarter.
            </p>
            <p>
              <strong className="text-foreground">Corrections are published, not buried.</strong> If a reader
              reports an error, we check it against a primary source and correct the article, updating its date.
              The contact page reaches us directly.
            </p>
            <p>
              <strong className="text-foreground">No invented statistics.</strong> We describe what the tools
              do in observable terms. Where we are uncertain, we say so rather than reaching for a number.
            </p>
          </div>
        </section>

        <section className="mt-8">
          <h2 className="font-display flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-muted-foreground">
            <RefreshCw className="h-4 w-4" /> How the site is maintained
          </h2>
          <ul className="mt-4 flex flex-col gap-2 text-sm leading-relaxed text-muted-foreground">
            <li>· The guide library is expanded as questions recur in support conversations.</li>
            <li>· Broken links and outdated screenshots are fixed rather than left to rot.</li>
            <li>· Navigation, sitemap and structured data are updated whenever a page is added or retired.</li>
            <li>· Pages carry dates so readers can judge how current the guidance is.</li>
          </ul>
        </section>

        <section className="mt-8">
          <h2 className="font-display flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-muted-foreground">
            <Users className="h-4 w-4" /> Who we are
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            R3X Chat is built and operated by its founding team, with hosting and AI access handled on managed
            infrastructure. The product supports both a self-hosted open-source model and a
            hosted model provider, so the same application can run in very different privacy contexts.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            We are not a large company and do not claim to be one. What we can offer is an honest description of
            how the product works, a direct route to the people who maintain it, and written guidance that does
            not overstate what AI can do.
          </p>
        </section>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link to="/guides" className="btn-neon">Read the guides</Link>
          <Link to="/contact" className="rounded-lg border border-border px-5 py-2.5 text-sm text-muted-foreground hover:border-primary/50 hover:text-foreground">
            Contact us
          </Link>
        </div>
      </main>

      <PublicNav />
      <SiteFooter />
    </div>
  );
}