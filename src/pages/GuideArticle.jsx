import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, CalendarDays, Clock, ChevronRight } from 'lucide-react';
import PublicNav from '@/components/site/PublicNav';
import SiteFooter from '@/components/site/SiteFooter';
import GuideCard from '@/components/site/GuideCard';
import { getGuide, getRelated, formatDate } from '@/content/guides';

export default function GuideArticle() {
  const { slug } = useParams();
  const guide = getGuide(slug);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (guide) return;
    const meta = document.createElement('meta');
    meta.name = 'prerender-status-code';
    meta.content = '404';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [slug, guide]);

  if (!guide) {
    return (
      <div className="min-h-screen">
        <main className="mx-auto w-full max-w-3xl px-4 py-20 text-center">
          <h1 className="font-display text-2xl font-bold">Article not found</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            That guide may have been renamed or retired. The full library is one click away.
          </p>
          <Link to="/guides" className="btn-neon mt-6">Browse all guides</Link>
        </main>
        <PublicNav />
        <SiteFooter />
      </div>
    );
  }

  const related = getRelated(guide);

  return (
    <div className="min-h-screen">
      <main className="mx-auto w-full max-w-3xl px-4 py-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
          <Link to="/guides" className="hover:text-primary">Guides</Link>
          <ChevronRight className="h-3 w-3" />
          <span>{guide.category}</span>
        </nav>

        <article className="mt-4">
          <h1 className="font-display text-2xl font-bold leading-snug tracking-wide text-foreground sm:text-3xl">
            {guide.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">{guide.excerpt}</p>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" /> Reviewed {formatDate(guide.updated)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" /> {guide.readingTime} min read
            </span>
            <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-primary">
              {guide.category}
            </span>
          </div>

          <hr className="my-6 border-border" />

          <div className="r3x-prose text-[15px] leading-relaxed text-muted-foreground">
            <ReactMarkdown>{guide.body}</ReactMarkdown>
          </div>

          <p className="mt-8 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
            Written and maintained by the R3X team. Spotted something out of date? Tell us on the{' '}
            <Link to="/contact" className="text-primary hover:underline">contact page</Link> and we will review it.
          </p>
        </article>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link to="/guides" className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground hover:border-primary/50 hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> All guides
          </Link>
          <Link to="/chat" className="btn-neon text-sm">Try it in R3X Chat</Link>
        </div>

        <section className="mt-12">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.18em] text-muted-foreground">
            Keep reading
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {related.map((g) => (
              <GuideCard key={g.slug} guide={g} />
            ))}
          </div>
        </section>
      </main>

      <PublicNav />
      <SiteFooter />
    </div>
  );
}