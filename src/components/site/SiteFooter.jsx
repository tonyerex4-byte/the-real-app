import { Link } from 'react-router-dom';
import { GUIDES, formatDate } from '@/content/guides';

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { to: '/', label: 'Home' },
      { to: '/chat', label: 'R3X Chat' },
      { to: '/studio', label: 'AI Studio' },
      { to: '/upgrade', label: 'Premium pass' },
    ],
  },
  {
    title: 'Learn',
    links: [
      { to: '/guides', label: 'Guides & articles' },
      { to: '/docs', label: 'Setup guide' },
      { to: '/faq', label: 'FAQ' },
    ],
  },
  {
    title: 'Company',
    links: [
      { to: '/about', label: 'About R3X' },
      { to: '/contact', label: 'Contact' },
      { to: '/privacy', label: 'Privacy Policy' },
      { to: '/terms', label: 'Terms of Service' },
    ],
  },
];

export default function SiteFooter() {
  const latest = GUIDES[0];

  return (
    <footer className="mt-16 w-full border-t border-border">
      <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-10 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <p className="font-display text-sm font-bold tracking-[0.18em]">
            R3X <span className="text-primary">CHAT</span>
          </p>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            A futuristic AI companion for writing, learning and creating — with plain-language guides on how to use AI well.
          </p>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground">{col.title}</h2>
            <ul className="mt-3 flex flex-col gap-1.5">
              {col.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-sm text-muted-foreground hover:text-primary">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-border/70">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-1 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} R3X Chat. All rights reserved.</p>
          {latest && (
            <p>
              Latest article: <Link to={`/guides/${latest.slug}`} className="text-primary hover:underline">{latest.title}</Link>
              {' '}· {formatDate(latest.updated)}
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}