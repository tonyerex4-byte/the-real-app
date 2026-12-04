import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { secrets } from 'base44:runtime';

const CURRENCY = 'NGN';
const PLANS = {
  '3months': { price: 5000, days: 90 },
  '1year': { price: 50000, days: 365 },
  'lifetime': { price: 500000, days: null },
};
const LIFETIME_UNTIL = '2999-12-31T00:00:00.000Z';
const DEFAULT_PLAN = '3months';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const txRef = String(body.tx_ref || '').trim();
    if (!txRef) return Response.json({ error: 'missing_tx_ref' }, { status: 400 });

    const page = await base44.asServiceRole.entities.PremiumPass.filter(
      { tx_ref: txRef, user_email: user.email },
      { limit: 1 }
    );
    const pass = page.items[0];
    if (!pass) return Response.json({ error: 'pass_not_found' }, { status: 404 });
    const planDef = PLANS[pass.plan] || PLANS[DEFAULT_PLAN];

    if (pass.status === 'active' && pass.activated_until && new Date(pass.activated_until) > new Date()) {
      return Response.json({ status: 'active', activated_until: pass.activated_until });
    }

    const secretKey = String(secrets.get('FLUTTERWAVE_SECRET_KEY') || '').trim();
    if (!secretKey) {
      return Response.json({ error: 'not_configured', message: 'Flutterwave secret key is missing.' }, { status: 503 });
    }

    // Server-side verification: never trust the browser's status parameter.
    const res = await fetch(
      'https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=' + encodeURIComponent(txRef),
      { headers: { Authorization: 'Bearer ' + secretKey }, signal: AbortSignal.timeout(15000) }
    );
    const data = await res.json().catch(() => null);
    const tx = data && data.data;

    const verified =
      data && data.status === 'success' &&
      tx && tx.status === 'successful' &&
      tx.tx_ref === txRef &&
      tx.currency === CURRENCY &&
      typeof tx.amount === 'number' && tx.amount >= planDef.price;

    if (!verified) {
      return Response.json({
        error: 'verification_failed',
        message: (data && data.message) || 'Payment could not be verified.',
      }, { status: 400 });
    }

    const activatedUntil = planDef.days
      ? new Date(Date.now() + planDef.days * 24 * 60 * 60 * 1000).toISOString()
      : LIFETIME_UNTIL;
    await base44.asServiceRole.entities.PremiumPass.update(pass.id, {
      status: 'active',
      transaction_id: String(tx.id || ''),
      activated_until: activatedUntil,
    });

    return Response.json({ status: 'active', activated_until: activatedUntil });
  } catch (error) {
    return Response.json({ error: 'server_error', message: error.message }, { status: 500 });
  }
}