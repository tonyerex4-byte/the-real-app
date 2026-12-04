import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Settings as SettingsIcon, Zap, AlertTriangle, Wand2, ShieldCheck } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useUsage } from '@/hooks/useUsage';
import { listChats, getChat, saveChat, removeChat, newId, bumpUsage } from '@/lib/localStore';
import R3XLogo from '@/components/R3XLogo';
import HistoryRail from '@/components/chat/HistoryRail';
import MessageBubble from '@/components/chat/MessageBubble';
import ChatComposer from '@/components/chat/ChatComposer';
import EmptyChat from '@/components/chat/EmptyChat';
import MobileTabBar from '@/components/nav/MobileTabBar';


const Typing = () => (
  <div className="flex justify-start">
    <div className="panel flex items-center gap-1.5 px-4 py-3.5">
      <span className="h-2 w-2 animate-bounce rounded-full bg-primary" style={{ animationDelay: '0ms' }} />
      <span className="h-2 w-2 animate-bounce rounded-full bg-primary" style={{ animationDelay: '150ms' }} />
      <span className="h-2 w-2 animate-bounce rounded-full bg-primary" style={{ animationDelay: '300ms' }} />
    </div>
  </div>
);

export default function Chat() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState(null); // { type: 'error' | 'limit', text }
  const [search, setSearch] = useState('');
  const [railOpen, setRailOpen] = useState(false);
  const [desktopRail, setDesktopRail] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 1024);
  const { used, limit, premiumUntil, isAdmin, refresh: refreshUsage } = useUsage();
  const scrollRef = useRef(null);

  useEffect(() => {
    setConversations(listChats());
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, sending]);

  const openConversation = useCallback((id) => {
    const chat = getChat(id);
    setActiveId(id);
    setMessages(chat ? chat.messages : []);
    setRailOpen(false);
    setNotice(null);
  }, []);

  const newChat = () => {
    setActiveId(null);
    setMessages([]);
    setNotice(null);
    setRailOpen(false);
  };

  const deleteConversation = (c) => {
    if (!window.confirm('Delete this chat and all its messages?')) return;
    removeChat(c.id);
    if (activeId === c.id) newChat();
    setConversations(listChats(search));
  };

  const send = async (text, opts = {}) => {
    const attachment = opts.attachment || null;
    const message = (typeof text === 'string' ? text : input).trim();
    if ((!message && !attachment) || sending) return;

    if (!attachment && !isAdmin && !premiumUntil && used >= limit) {
      setNotice({
        type: 'limit',
        text: `You've used all ${limit} free messages for today. Your limit resets at midnight UTC — or unlock unlimited with Premium.`,
      });
      return;
    }

    const defaultContent = message || (attachment.kind === 'audio' ? 'Voice note' : attachment.name);
    const userMessage = {
      id: newId(),
      role: 'user',
      content: defaultContent,
      attachment_uri: attachment ? attachment.uri : undefined,
      attachment_name: attachment ? attachment.name : undefined,
      attachment_type: attachment ? attachment.type : undefined,
      attachment_size: attachment ? attachment.size : undefined,
    };

    const conversationId = activeId || newId();
    const existing = getChat(conversationId);
    const chat = existing || {
      id: conversationId,
      title: defaultContent.slice(0, 60),
      created_date: new Date().toISOString(),
      messages: [],
    };
    const history = chat.messages
      .slice(-12)
      .map((m) => ({ role: m.role, content: m.content }));
    const withUserMessage = [...chat.messages, userMessage];

    saveChat({ ...chat, messages: withUserMessage });
    setActiveId(conversationId);
    setMessages(withUserMessage);
    setInput('');
    setNotice(null);
    setSending(true);

    try {
      if (attachment) {
        // Shared file / voice note — kept in this chat on this device.
        return;
      }
      const res = await base44.functions.invoke('r3xChat', { message: defaultContent, history });
      const data = res.data || {};
      if (!data.reply) throw new Error('no_reply');
      const reply = {
        id: newId(),
        role: 'assistant',
        content: data.reply,
        provider: data.provider || '',
      };
      const finalMessages = [...withUserMessage, reply];
      saveChat({ ...chat, messages: finalMessages });
      setMessages(finalMessages);
      bumpUsage();
      refreshUsage();
    } catch (e) {
      setNotice({ type: 'error', text: 'Your message could not be sent. Please try again in a moment.' });
    } finally {
      setConversations(listChats(search));
      setSending(false);
    }
  };

  const railProps = {
    conversations,
    activeId,
    onSelect: openConversation,
    onNew: newChat,
    onDelete: deleteConversation,
    search,
    setSearch: (v) => {
      setSearch(v);
      setConversations(listChats(v));
    },
    usage: { used, limit, premiumUntil, isAdmin },
    user,
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {desktopRail && (
        <aside className="hidden w-72 shrink-0 border-r border-border bg-card/50 md:flex md:flex-col">
          <HistoryRail {...railProps} onClose={() => setDesktopRail(false)} />
        </aside>
      )}

      {railOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setRailOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85%] border-r border-border bg-card shadow-2xl">
            <HistoryRail {...railProps} onClose={() => setRailOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="safe-top flex items-center justify-between gap-3 border-b border-border px-3 py-2.5 sm:px-5">
          <div className="flex items-center gap-3">
            <button
              className={`rounded-lg p-1 text-muted-foreground hover:text-foreground ${railOpen || desktopRail ? 'hidden' : ''}`}
              onClick={() => (window.innerWidth < 768 ? setRailOpen(true) : setDesktopRail((v) => !v))}
              aria-label="Toggle chat history"
            >
              <Menu className="h-5 w-5" />
            </button>
            <R3XLogo className="h-9 w-9" glow />
            <div className="leading-tight">
              <div className="font-display text-sm font-bold tracking-widest">R3X CHAT</div>
              <div className="hidden text-[11px] text-muted-foreground sm:block">Your AI companion</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isAdmin ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/50 bg-accent/10 px-3 py-1 text-xs text-accent">
                <ShieldCheck className="h-3.5 w-3.5" /> Free Unlimited
              </span>
            ) : premiumUntil ? (
              <Link to="/upgrade" className="inline-flex items-center gap-1.5 rounded-full border border-accent/50 bg-accent/10 px-3 py-1 text-xs text-accent">
                <Zap className="h-3.5 w-3.5" /> Premium
              </Link>
            ) : (
              <Link to="/upgrade" className="hidden items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs text-primary transition-colors hover:bg-primary/20 sm:inline-flex">
                <Zap className="h-3.5 w-3.5" /> Go Premium
              </Link>
            )}
            <Link to="/studio" className="hidden rounded-lg border border-border p-2 text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground md:inline-flex" aria-label="R3X Studio">
              <Wand2 className="h-4 w-4" />
            </Link>
            <Link to="/settings" className="hidden rounded-lg border border-border p-2 text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground md:inline-flex" aria-label="Settings">
              <SettingsIcon className="h-4 w-4" />
            </Link>
          </div>
        </header>

        <div ref={scrollRef} className="scroll-thin flex-1 overflow-y-auto">
          <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-6">
            {messages.length === 0 && !sending && !notice && <EmptyChat onSuggestion={(t) => send(t)} />}

            {notice && (
              <div className={`panel flex items-start gap-3 p-4 ${notice.type === 'limit' ? 'border-accent/50' : 'border-destructive/50'}`}>
                {notice.type === 'limit' ? (
                  <Zap className="h-5 w-5 shrink-0 text-accent" />
                ) : (
                  <AlertTriangle className="h-5 w-5 shrink-0 text-destructive" />
                )}
                <div className="text-sm">
                  <p className="text-foreground">{notice.text}</p>
                  {notice.type === 'limit' && (
                    <Link to="/upgrade" className="btn-neon mt-3 inline-flex px-4 py-2 text-sm">
                      Upgrade — ₦5,000 for 3 months unlimited
                    </Link>
                  )}
                </div>
              </div>
            )}

            {messages.map((m) => (
              <MessageBubble key={m.id} message={m} />
            ))}
            {sending && <Typing />}
          </div>
        </div>

        <ChatComposer value={input} onChange={setInput} onSend={() => send()} disabled={sending} />
      </div>
      <MobileTabBar />
    </div>
  );
}