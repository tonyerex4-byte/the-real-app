import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { formatDate } from '@/content/guides';

export default function GuideCard({ guide }) {
  return (
    <Link
      to={`/guides/${guide.slug}`}
      className="panel group flex flex-col p-5 transition-colors hover:border-primary/40"
    >
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em]">
        <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-primary">
          {guide.category}
        </span>
        <span className="text-muted-foreground">{guide.readingTime} min read</span>
      </div>
      <h3 className="mt-3 font-semibold leading-snug text-foreground group-hover:text-primary">{guide.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{guide.excerpt}</p>
      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
        <span>{formatDate(guide.updated)}</span>
        <span className="inline-flex items-center gap-1 text-primary">
          Read <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}