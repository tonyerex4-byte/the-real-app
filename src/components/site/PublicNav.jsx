import { Link, useLocation } from 'react-router-dom';
import logoUrl from '@/assets/r3x-logo.png';

const LINKS = [
  { to: '/guides', label: 'Guides' },
  { to: '/docs', label: 'Docs' },
  { to: '/faq', label: 'FAQ' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function PublicNav() {
  const { pathname } = useLocation();

  return (
    <nav aria-label="Site" className="w-full border-t border-border/70 bg-card/40">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-5 gap-y-3 px-4 py-4">
        <Link to="/" className="flex items-center gap-2.5">
          <img src={logoUrl} alt="R3X home" className="h-7 w-7 rounded-full object-cover" />
          <span className="font-display text-sm font-bold tracking-[0.18em]">
            R3X <span className="text-primary">CHAT</span>
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-1">
          {LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                pathname.startsWith(l.to)
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}