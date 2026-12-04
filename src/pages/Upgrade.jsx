import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, Zap, Loader2, ShieldCheck, XCircle } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useUsage } from '@/hooks/useUsage';
import { Button } from '@/components/ui/button';

const PERKS = [
  'Unlimited messages — no daily cap',
  'AI Studio: picture, video & voice generation',
  'Priority responses at peak times',
  'Works on desktop, mobile web, and the Android app',
];

const PLANS = [
  {
    id: '3months',
    name: '3 Months',
    price: '₦5,000',
    period: '/ 3 months',
    perks: ['Everything in Premium', 'Full access for 3 months'],
  },
  {
    id: '1year',
    name: '1 Year',
    price: '₦50,000',
    period: '/ 12 months',
    badge: 'BEST VALUE — 2 MONTHS FREE',
    perks: ['Everything in Premium', 'Full access for 12 months', 'Two months free vs the 3-month plan'],
  },
  {
    id: 'lifetime',
    name: 'Lifetime',
    price: '₦500,000',
    period: '/ forever',
    badge: 'ULTIMATE — NEVER EXPIRES',
    perks: ['Everything in Premium', 'Unlimited access forever', 'Never renew or pay again'],
  },
];

export default function Upgrade() {
  const { premiumUntil, refresh: refreshUsage } = useUsage();
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState(null); // { ok, message, activated_until }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const txRef = params.get('reference') || params.get('tx_ref');
    if (!txRef) return;
    window.history.replaceState({}, '', '/upgrade');

    const verify = async () => {
      setVerifying(true);
      try {
        const res = await base44.functions.invoke('verifyPremiumPayment', { tx_ref: txRef });
        const d = res.data;
        if (d && d.status === 'active') {
          setVerifyResult({ ok: true, activated_until: d.activated_until });
          refreshUsage();
        } else {
          setVerifyResult({ ok: false, message: (d && d.message) || 'Payment could not be verified.' });
        }
      } catch (e) {
        setVerifyResult({ ok: false, message: (e.response && e.response.data && e.response.data.message) || 'Verification failed. Contact support if you were charged.' });
      } finally {
        setVerifying(false);
      }
    };
    verify();
  }, [refreshUsage]);

  const active = premiumUntil || (verifyResult && verifyResult.ok && verifyResult.activated_until);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 py-8">
      <div className="mb-6 flex items-center gap-3">
        <Link to="/chat" className="inline-flex"><Button variant="outline" size="icon" aria-label="Back to chat"><ArrowLeft className="h-4 w-4" /></Button></Link>
        <h1 className="font-display text-xl font-bold tracking-wide">R3X Premium</h1>
      </div>

      {verifying && (
        <div className="panel mb-4 flex items-center gap-3 p-4 text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-primary" /> Verifying your payment securely on the server…
        </div>
      )}

      {verifyResult && !verifyResult.ok && (
        <div className="panel mb-4 flex items-start gap-3 border-destructive/50 p-4 text-sm">
          <XCircle className="h-5 w-5 shrink-0 text-destructive" />
          <p>{verifyResult.message}</p>
        </div>
      )}

      {active ? (
        <div className="panel flex flex-col items-center p-8 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-accent/50 bg-accent/10">
            <ShieldCheck className="h-7 w-7 text-accent" />
          </div>
          <h2 className="font-display mt-4 text-lg font-bold tracking-wide text-accent">Premium is active</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Unlimited messages until <span className="text-foreground">{new Date(active).toLocaleDateString()}</span>.
          </p>
          <Link to="/chat" className="btn-neon mt-6 inline-flex px-5 py-2.5 text-sm">Back to R3X Chat</Link>
        </div>
      ) : (
        <div>
          <div className="panel flex items-center gap-2 p-4 sm:p-5">
            <Zap className="h-5 w-5 text-accent" />
            <span className="font-display text-sm font-bold tracking-widest text-accent">PREMIUM PASS</span>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {PLANS.map((plan) => (
              <div key={plan.id} className="panel flex flex-col p-6">
                {plan.badge && (
                  <span className="mb-3 self-start rounded-full border border-accent/50 bg-accent/10 px-2.5 py-1 text-[10px] font-bold tracking-widest text-accent">
                    {plan.badge}
                  </span>
                )}
                <h3 className="font-display text-base font-bold tracking-wide">{plan.name}</h3>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-display whitespace-nowrap text-2xl font-bold text-glow-magenta sm:text-3xl">{plan.price}</span>
                  <span className="text-xs text-muted-foreground">{plan.period}</span>
                </div>
                <ul className="mt-4 flex flex-1 flex-col gap-2 text-sm">
                  {PERKS.map((p) => (
                    <li key={p} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span className="text-foreground/90">{p}</span>
                    </li>
                  ))}
                </ul>
                <Button className="mt-6 w-full py-3 text-sm" variant="outline" disabled>
                  Coming soon
                </Button>
              </div>
            ))}
          </div>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5" /> Premium passes are coming soon — payments are paused for now, and your free daily messages keep working.
          </p>
        </div>
      )}
    </div>
  );
}