import { useMemo, useState } from 'react';
import { BookOpen } from 'lucide-react';
import PublicNav from '@/components/site/PublicNav';
import SiteFooter from '@/components/site/SiteFooter';
import GuideCard from '@/components/site/GuideCard';
import { GUIDES, CATEGORIES } from '@/content/guides';

export default function Guides() {
  const [category, setCategory] = useState('All');

  const visible = useMemo(
    () => (category === 'All' ? GUIDES : GUIDES.filter((g) => g.category === category)),
    [category]
  );

  return (
    <div className="min-h-screen">
      <main className="mx-auto w-full max-w-5xl px-4 py-10">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-primary">
          <BookOpen className="h-4 w-4" /> Learning centre
        </div>
        <h1 className="font-display mt-3 text-2xl font-bold tracking-wide sm:text-3xl">
          Guides for using AI <span className="text-primary">well</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Practical, original articles written and maintained by the R3X team: prompting technique, study and
          work workflows, creative tooling, and honest explanations of how these systems handle your data.
          Every article shows the date it was last reviewed.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                category === c
                  ? 'border-primary/60 bg-primary/10 text-primary'
                  : 'border-border text-muted-foreground hover:border-primary/40 hover:text-foreground'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {visible.map((g) => (
            <GuideCard key={g.slug} guide={g} />
          ))}
        </div>

        <section className="panel mt-8 p-5">
          <h2 className="font-semibold text-foreground">Looking for the technical setup?</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            The <a href="/docs" className="text-primary hover:underline">setup guide</a> covers connecting an AI
            provider, installing R3X as a desktop or Android app, payments, security and usage limits.
          </p>
        </section>
      </main>

      <PublicNav />
      <SiteFooter />
    </div>
  );
}