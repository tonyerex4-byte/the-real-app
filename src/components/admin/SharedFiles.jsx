import { useEffect, useState } from 'react';
import { ChevronDown, Download, FileText, Loader2, Mic, Paperclip, SendHorizonal } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';

// Admin view of every file and voice note users shared in chat,
// with a reply box for feedback that lands in the user's chat.
export default function SharedFiles() {
  const { toast } = useToast();
  const [items, setItems] = useState(null);
  const [userEmails, setUserEmails] = useState({});
  const [openId, setOpenId] = useState(null); // message id of the open item
  const [thread, setThread] = useState([]);
  const [threadLoading, setThreadLoading] = useState(false);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const load = async () => {
      const [msgs, convs, users] = await Promise.all([
        base44.entities.Message.filter({ attachment_uri: { $exists: true } }, { sort: '-created_date', limit: 100 }),
        base44.entities.Conversation.filter({}, { limit: 200 }),
        base44.entities.User.list(),
      ]);
      const uMap = {};
      (Array.isArray(users) ? users : users.items || []).forEach((u) => {
        uMap[u.id] = u.email;
      });
      const convMap = {};
      convs.items.forEach((c) => {
        convMap[c.id] = c;
      });
      setUserEmails(uMap);
      setItems(
        msgs.items.map((m) => ({
          ...m,
          sender: uMap[m.owner_user_id || m.created_by_id] || 'Unknown user',
          hasConversation: Boolean(convMap[m.conversation_id]),
        }))
      );
    };
    load();
  }, []);

  const ownerOf = (m) => m.owner_user_id || m.created_by_id;

  const openThread = async (m) => {
    if (openId === m.id) {
      setOpenId(null);
      setThread([]);
      return;
    }
    setOpenId(m.id);
    setThreadLoading(true);
    const page = await base44.entities.Message.filter(
      { conversation_id: m.conversation_id },
      { sort: 'created_date', limit: 200 }
    );
    setThread(page.items);
    setThreadLoading(false);
  };

  const sendReply = async (m) => {
    const text = reply.trim();
    if (!text || sending) return;
    setSending(true);
    try {
      const created = await base44.entities.Message.create({
        conversation_id: m.conversation_id,
        role: 'assistant',
        content: text,
        provider: 'admin',
        owner_user_id: ownerOf(m),
      });
      setThread((t) => [...t, created]);
      setReply('');
      toast({ title: 'Feedback sent', description: 'Your reply appears in the user\'s chat.' });
    } catch (e) {
      toast({ title: 'Could not send', description: 'Please try again.', variant: 'destructive' });
    } finally {
      setSending(false);
    }
  };

  const openFile = async (m) => {
    try {
      const r = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: m.attachment_uri, expires_in: 3600 });
      if (r && r.signed_url) window.open(r.signed_url, '_blank');
    } catch (e) {
      toast({ title: 'Could not open file', description: 'Please try again.', variant: 'destructive' });
    }
  };

  if (!items) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {items.length === 0 ? (
        <p className="panel p-6 text-center text-sm text-muted-foreground">No files shared yet — attachments and voice notes users send in chat will appear here.</p>
      ) : (
        items.map((m) => (
          <div key={m.id} className="panel p-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              {(m.attachment_type || '').startsWith('audio') ? <Mic className="h-4 w-4 text-primary" /> : <Paperclip className="h-4 w-4 text-primary" />}
              <span className="font-medium text-foreground">{m.sender}</span>
              <span>·</span>
              <span className="min-w-0 flex-1 truncate">{m.attachment_name}</span>
              <span>{Math.round((m.attachment_size || 0) / 1024)} KB</span>
              <span>{new Date(m.created_date).toLocaleString()}</span>
            </div>
            {m.content && m.content !== m.attachment_name && m.content !== 'Voice note' && (
              <p className="mt-2 text-sm text-foreground">{m.content}</p>
            )}
            <div className="mt-3 flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={() => openFile(m)}>
                <Download className="mr-1.5 h-3.5 w-3.5" /> Open file
              </Button>
              <Button variant="ghost" size="sm" onClick={() => openThread(m)} disabled={!m.hasConversation}>
                <ChevronDown className="mr-1.5 h-3.5 w-3.5" /> {openId === m.id ? 'Hide thread' : 'Thread & feedback'}
              </Button>
            </div>

            {openId === m.id && (
              <div className="mt-3 border-t border-border pt-3">
                {threadLoading ? (
                  <div className="flex justify-center py-3"><Loader2 className="h-4 w-4 animate-spin text-primary" /></div>
                ) : (
                  <div className="flex max-h-72 flex-col gap-2 overflow-y-auto scroll-thin">
                    {thread.map((tm) => (
                      <div key={tm.id} className={`rounded-lg px-3 py-2 text-sm ${tm.role === 'user' ? 'bg-primary/10' : 'bg-muted/40'}`}>
                        <span className="mr-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                          {tm.role === 'user' ? 'User' : 'R3X'}
                        </span>
                        {tm.attachment_uri && tm.id !== m.id && (
                          <span className="mr-1 inline-flex items-center gap-1 text-[11px] text-primary"><FileText className="h-3 w-3" /> file</span>
                        )}
                        <span className="whitespace-pre-wrap break-words">{tm.content}</span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-3 flex items-end gap-2">
                  <Textarea
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    rows={2}
                    maxLength={4000}
                    placeholder="Write feedback — the user will see it in this chat"
                    className="resize-none text-sm"
                  />
                  <Button className="btn-neon h-10 w-10 shrink-0 !p-0" onClick={() => sendReply(m)} disabled={sending || !reply.trim()} aria-label="Send feedback">
                    <SendHorizonal className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}