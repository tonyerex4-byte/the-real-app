import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut, Trash2, Zap, Loader2, CalendarClock, MessageSquare } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useUsage } from '@/hooks/useUsage';
import { clearChats } from '@/lib/localStore';
import MobileTabBar from '@/components/nav/MobileTabBar';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

export default function Settings() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { used, limit, premiumUntil, refresh: refreshUsage } = useUsage();
  const { toast } = useToast();
  const [deleteStep, setDeleteStep] = useState(0); // 0 hidden, 1 = first confirm, 2 = type DELETE
  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const deleteAccount = async () => {
    setDeleting(true);
    setDeleteError('');
    try {
      const res = await base44.functions.invoke('deleteMyAccount', {});
      if (res.data && res.data.error) {
        setDeleteError(res.data.error);
        setDeleting(false);
        return;
      }
      await base44.auth.logout('/');
    } catch (e) {
      setDeleteError(e.message || 'Could not delete the account. Please try again.');
      setDeleting(false);
    }
  };

  const clearAllChats = () => {
    if (!window.confirm('Delete ALL chats saved on this device? This cannot be undone.')) return;
    clearChats();
    refreshUsage();
    toast({ title: 'Chat history cleared' });
  };

  const signOut = async () => {
    await base44.auth.logout('/');
  };

  return (
    <div className="mx-auto min-h-screen w-full max-w-2xl px-4 py-8 pb-24 md:pb-8">
      <div className="mb-6 flex items-center gap-3">
        <Button variant="outline" size="icon" onClick={() => navigate('/chat')} aria-label="Back to chat">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="font-display text-xl font-bold tracking-wide">Settings</h1>
      </div>

      <div className="flex flex-col gap-4">
        {!user && (
          <div className="panel p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <MessageSquare className="h-4 w-4 text-primary" /> No account needed
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              R3X works without signing in. Your chats and creations are saved on this device only — clearing your
              browser data removes them.
            </p>
            <Link to="/chat" className="btn-neon mt-4 inline-flex px-4 py-2 text-sm">Back to chat</Link>
          </div>
        )}

        {user && (
          <div className="panel p-5">
            <h2 className="text-sm font-semibold text-foreground">Account</h2>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-muted-foreground">Name</dt>
              <dd>{user.full_name ? user.full_name : '—'}</dd>
              <dt className="text-muted-foreground">Email</dt>
              <dd className="break-all">{user.email}</dd>
              <dt className="text-muted-foreground">Role</dt>
              <dd className="capitalize">{user.role}</dd>
            </dl>
          </div>
        )}

        <div className="panel p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Zap className="h-4 w-4 text-accent" /> Plan & usage
          </h2>
          {premiumUntil ? (
            <p className="mt-3 flex items-center gap-2 text-sm text-accent">
              <CalendarClock className="h-4 w-4" />
              Premium active until {new Date(premiumUntil).toLocaleDateString()} — unlimited messages.
            </p>
          ) : (
            <>
              <p className="mt-3 text-sm text-muted-foreground">
                Free plan · <span className="text-foreground">{used} of {limit}</span> messages used today. Resets at midnight UTC.
              </p>
              <Link to="/upgrade" className="btn-neon mt-4 inline-flex px-4 py-2 text-sm">
                Upgrade — ₦5,000 for 3 months unlimited
              </Link>
            </>
          )}
        </div>

        <div className="panel border-destructive/40 p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Trash2 className="h-4 w-4 text-destructive" /> Data
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">Delete all chats saved on this device permanently.</p>
          <Button variant="destructive" className="mt-3" onClick={clearAllChats}>
            Clear chat history
          </Button>
        </div>

        {user && (
          <div className="panel border-destructive/40 p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Trash2 className="h-4 w-4 text-destructive" /> Delete account
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Permanently delete your account and ALL personal data — chats, messages, uploaded files and media. This cannot be undone.
            </p>
            <Button variant="destructive" className="mt-3" onClick={() => { setDeleteStep(1); setConfirmText(''); setDeleteError(''); }}>
              Delete account
            </Button>
          </div>
        )}

        {user && (
          <div className="panel p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <LogOut className="h-4 w-4" /> Session
            </h2>
            <Button variant="outline" className="mt-3" onClick={signOut}>Sign out</Button>
          </div>
        )}
      </div>

      {deleteStep > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70" onClick={() => !deleting && setDeleteStep(0)} />
          <div className="panel relative w-full max-w-md p-6" role="dialog" aria-modal="true">
            <h2 className="text-base font-semibold text-destructive">Permanently delete your account?</h2>
            {deleteStep === 1 ? (
              <>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  This permanently deletes your account and all personal data — every conversation, message, uploaded file and media asset.
                  Your premium pass (if any) is also removed. <strong className="text-foreground">This action cannot be undone.</strong>
                </p>
                <div className="mt-5 flex gap-2">
                  <Button variant="outline" onClick={() => setDeleteStep(0)} disabled={deleting}>Cancel</Button>
                  <Button variant="destructive" onClick={() => setDeleteStep(2)} disabled={deleting}>I understand — continue</Button>
                </div>
              </>
            ) : (
              <>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Final confirmation: type <span className="font-semibold text-foreground">DELETE</span> below to confirm.
                </p>
                <input
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder="Type DELETE"
                  disabled={deleting}
                  className="mt-3 w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm outline-none focus:border-destructive/60"
                />
                {deleteError && <p className="mt-2 text-sm text-destructive">{deleteError}</p>}
                <div className="mt-5 flex gap-2">
                  <Button variant="outline" onClick={() => setDeleteStep(0)} disabled={deleting}>Cancel</Button>
                  <Button variant="destructive" disabled={confirmText !== 'DELETE' || deleting} onClick={deleteAccount}>
                    {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Permanently delete
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <MobileTabBar />
    </div>
  );
}