import { NavLink } from 'react-router-dom';
import { MessageSquare, Wand2, Settings as SettingsIcon } from 'lucide-react';

const TABS = [
  { to: '/chat', icon: MessageSquare, label: 'Chat' },
  { to: '/studio', icon: Wand2, label: 'Studio' },
  { to: '/settings', icon: SettingsIcon, label: 'Settings' },
];

export default function MobileTabBar() {
  return (
    <nav
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-card/95 backdrop-blur md:hidden"
      aria-label="Main navigation"
    >
      {TABS.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] transition-colors ${
              isActive ? 'text-primary' : 'text-muted-foreground'
            }`
          }
        >
          <Icon className="h-5 w-5" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}