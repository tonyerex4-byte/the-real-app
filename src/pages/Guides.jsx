import { useMemo, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import PublicNav from '@/components/site/PublicNav';
import SiteFooter from '@/components/site/SiteFooter';
import GuideCard from '@/components/site/GuideCard';
import { GUIDES, CATEGORIES } from '@/content/guides';

function searchableText(guide) {
  return [
    guide.title,
    guide.description,
    guide.excerpt,
    guide.summary,
    guide.category,
    guide.tags,
    guide.content,
  ]
    .flat(Infinity)
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

export default function Guides() {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  const visible = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return GUIDES.filter((guide) => {
      const matchesCategory = category === 'All' || guide.category === category;
      const matchesQuery = !normalizedQuery || searchableText(guide).includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [category, query]);

  return (
    <div className="min-h-screen">
      <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-primary">
          <BookOpen className="h-4 w-4" /> Learning centre
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-wide sm:text-3xl">
          Guides for using AI <span className="text-primary">well</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Practical, original articles written and maintained by the R3X team: prompting technique, study and work workflows, creative tooling, and honest explanations of how these systems handle your data.
          Every article shows the date it was last reviewed.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative block flex-1">
            <span className="sr-only">Search guides</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search guides by topic or keyword"
              className="w-full rounded-full border border-border bg-background py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </label>
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="self-start rounded-full border border-border px-3 py-2 text-xs text-muted-foreground transition hover:text-foreground sm:self-auto"
            >
              Clear search
            </button>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                category === item
                  ? 'border-primary/60 bg-primary/10 text-primary'
                  : 'border-border bg-muted/20 text-muted-foreground hover:border-primary/40 hover:text-foreground'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mt-6 text-xs text-muted-foreground" aria-live="polite">
          {visible.length} {visible.length === 1 ? 'guide' : 'guides'} found
        </div>

        {visible.length > 0 ? (
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {visible.map((guide) => (
              <GuideCard key={guide.slug} guide={guide} />
            ))}
          </div>
        ) : (
          <section className="mt-3 rounded-xl border border-dashed border-border p-8 text-center">
            <h2 className="font-semibold text-foreground">No guides found</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Try a broader keyword or choose the All category.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('All');
              }}
              className="mt-4 rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition hover:opacity-90"
            >
              Show all guides
            </button>
          </section>
        )}

        <section className="mt-8 rounded-xl border border-border p-5">
          <h2 className="font-semibold text-foreground">Looking for the technical setup?</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            The <a href="/docs" className="text-primary hover:underline">setup guide</a> covers connecting an AI provider, installing R3X as a desktop or Android app, payments, security and usage limits.
          </p>
        </section>
      </main>
      <PublicNav />
      <SiteFooter />
    </div>
  );
}
