import { Link } from 'react-router-dom';
import { Plus, Search, Settings as SettingsIcon, ShieldCheck, Trash2, X, Zap, BookOpen } from 'lucide-react';
import R3XLogo from '@/components/R3XLogo';

export default function HistoryRail({ conversations, activeId, onSelect, onNew, onDelete, search, setSearch, usage, onClose, user }) {
  const premium = usage.premiumUntil;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 py-3">
        <button onClick={onClose} className="flex items-center gap-2.5" aria-label="Close chat history">
          <R3XLogo className="h-8 w-8" glow />
        </button>
        {onClose && (
          <button onClick={onClose} className="p-1 text-muted-foreground hover:text-foreground" aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="px-3">
        <button
          onClick={onNew}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-primary/40 bg-primary/10 px-3 py-2 text-sm text-primary transition-colors hover:bg-primary/20"
        >
          <Plus className="h-4 w-4" /> New chat
        </button>
      </div>

      <div className="px-3 pt-3">
        <div className="flex items-center gap-2 rounded-lg border border-border bg-background/60 px-3 py-2">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search chats"
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
      </div>

      <div className="scroll-thin mt-2 flex-1 overflow-y-auto px-2">
        {conversations.length === 0 && (
          <p className="px-3 py-6 text-center text-xs text-muted-foreground">No chats yet</p>
        )}
        {conversations.map((c) => (
          <div
            key={c.id}
            className={`group flex items-center gap-1 rounded-lg px-3 py-2 text-sm transition-colors ${
              c.id === activeId ? 'bg-primary/10 text-primary' : 'text-foreground/80 hover:bg-secondary'
            }`}
          >
            <button onClick={() => onSelect(c.id)} className="min-w-0 flex-1 truncate text-left">
              {c.title || 'Untitled chat'}
            </button>
            {onDelete && (
              <button
                onClick={() => onDelete(c)}
                className="shrink-0 text-muted-foreground opacity-0 transition-opacity hover:text-destructive focus:opacity-100 group-hover:opacity-100"
                aria-label="Delete chat"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="border-t border-border p-3 text-xs">
        {usage.isAdmin ? (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-accent/40 bg-accent/10 px-3 py-2 text-accent">
            <ShieldCheck className="h-3.5 w-3.5" /> Admin — Free unlimited
          </div>
        ) : premium ? (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-accent/40 bg-accent/10 px-3 py-2 text-accent">
            <Zap className="h-3.5 w-3.5" /> Premium active
          </div>
        ) : (
          <Link
            to="/upgrade"
            className="block rounded-lg border border-border px-3 py-2 text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
          >
            Daily usage: <span className="text-foreground">{usage.used}/{usage.limit}</span>
            {' '}· <span className="text-primary">Go Premium</span>
          </Link>
        )}
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          <Link to="/settings" className="flex flex-col items-center gap-1 rounded-lg border border-border px-1 py-2 text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground">
            <SettingsIcon className="h-3.5 w-3.5" /> Settings
          </Link>
          {user && user.role === 'admin' && (
            <Link to="/admin" className="flex flex-col items-center gap-1 rounded-lg border border-border px-1 py-2 text-muted-foreground transition-colors hover:border-accent/50 hover:text-foreground">
              <ShieldCheck className="h-3.5 w-3.5" /> Admin
            </Link>
          )}
          <Link to="/docs" className="flex flex-col items-center gap-1 rounded-lg border border-border px-1 py-2 text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground">
            <BookOpen className="h-3.5 w-3.5" /> Guide
          </Link>
        </div>
        {user && <p className="mt-2 truncate text-center text-[10px] text-muted-foreground">{user.email}</p>}
      </div>
    </div>
  );
}