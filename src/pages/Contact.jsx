import { useState } from 'react';
import { Mail, CheckCircle2, Loader2, Send } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import PublicNav from '@/components/site/PublicNav';
import SiteFooter from '@/components/site/SiteFooter';

const EMPTY = { name: '', email: '', subject: '', message: '' };

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (sending) return;
    setError('');
    setSending(true);
    try {
      const res = await base44.functions.invoke('sendContactMessage', form);
      if (res.data && res.data.ok) {
        setSent(true);
        setForm(EMPTY);
      } else {
        setError((res.data && res.data.message) || 'Your message could not be sent. Please try again.');
      }
    } catch (err) {
      const detail = err.response && err.response.data && err.response.data.message;
      setError(detail || 'Your message could not be sent. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen">
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <h1 className="font-display text-2xl font-bold tracking-wide sm:text-3xl">
          Contact <span className="text-primary">R3X</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Report a factual error in a guide, ask about a payment, or tell us something in the app is broken.
          Messages go to the team that maintains R3X and are usually answered within two working days.
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-[1.4fr_1fr]">
          <div className="panel p-5 sm:p-6">
            {sent ? (
              <div className="flex flex-col items-start gap-3 py-6">
                <CheckCircle2 className="h-8 w-8 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">Message sent</h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Thank you — your message has been recorded and the team has been notified. If you shared a
                  transaction reference, have it to hand in case we reply asking for more detail.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-2 rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground hover:border-primary/50 hover:text-foreground"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="flex flex-col gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5 text-sm">
                    <span className="text-muted-foreground">Your name</span>
                    <input
                      value={form.name}
                      onChange={update('name')}
                      required
                      maxLength={80}
                      className="rounded-lg border border-input bg-transparent px-3 py-2 text-sm text-foreground outline-none focus:border-primary/60 focus:ring-1 focus:ring-ring"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-sm">
                    <span className="text-muted-foreground">Email address</span>
                    <input
                      type="email"
                      value={form.email}
                      onChange={update('email')}
                      required
                      maxLength={120}
                      className="rounded-lg border border-input bg-transparent px-3 py-2 text-sm text-foreground outline-none focus:border-primary/60 focus:ring-1 focus:ring-ring"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1.5 text-sm">
                  <span className="text-muted-foreground">Subject</span>
                  <input
                    value={form.subject}
                    onChange={update('subject')}
                    required
                    maxLength={120}
                    placeholder="e.g. Premium pass did not activate"
                    className="rounded-lg border border-input bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground/60 focus:border-primary/60 focus:ring-1 focus:ring-ring"
                  />
                </label>

                <label className="flex flex-col gap-1.5 text-sm">
                  <span className="text-muted-foreground">Message</span>
                  <textarea
                    value={form.message}
                    onChange={update('message')}
                    required
                    rows={6}
                    maxLength={2000}
                    className="resize-none rounded-lg border border-input bg-transparent px-3 py-2 text-sm text-foreground outline-none focus:border-primary/60 focus:ring-1 focus:ring-ring"
                  />
                  <span className="text-[11px] text-muted-foreground">{form.message.length}/2000</span>
                </label>

                {error && <p className="text-sm text-destructive">{error}</p>}

                <button type="submit" disabled={sending} className="btn-neon self-start px-5 py-2.5 text-sm">
                  {sending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                  {sending ? 'Sending…' : 'Send message'}
                </button>
              </form>
            )}
          </div>

          <aside className="panel h-fit p-5">
            <Mail className="h-5 w-5 text-primary" />
            <h2 className="mt-3 font-semibold text-foreground">Before you write</h2>
            <ul className="mt-3 flex flex-col gap-2 text-sm leading-relaxed text-muted-foreground">
              <li>· Payment questions: include the transaction reference.</li>
              <li>· Broken features: say which page and what you expected.</li>
              <li>· Guide corrections: quote the sentence and, if you can, the source.</li>
              <li>· Never send passwords, card numbers or identity documents.</li>
            </ul>
            <p className="mt-4 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
              We reply by email to the address you provide. Messages are stored so the team can follow up.
            </p>
          </aside>
        </div>
      </main>

      <PublicNav />
      <SiteFooter />
    </div>
  );
}