import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { secrets } from 'base44:runtime';

// Premium checkout is paused — the app shows "Coming soon" instead of a pay button.
const PAYMENTS_DISABLED = true;

const CURRENCY = 'NGN';
const PLANS = {
  '3months': { price: 5000, days: 90, description: 'Unlimited AI messages for 3 months' },
  '1year': { price: 50000, days: 365, description: 'Unlimited AI messages for 12 months' },
  'lifetime': { price: 500000, days: null, description: 'Unlimited AI messages forever' },
};

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'unauthorized' }, { status: 401 });

    if (PAYMENTS_DISABLED) {
      return Response.json({ error: 'coming_soon', message: 'Premium passes are coming soon.' }, { status: 503 });
    }

    const secretKey = String(secrets.get('FLUTTERWAVE_SECRET_KEY') || '').trim();
    if (!secretKey) {
      return Response.json({
        error: 'not_configured',
        message: 'Flutterwave is not configured yet. Add the FLUTTERWAVE_SECRET_KEY secret in the app settings.',
      }, { status: 503 });
    }

    const body = await req.json().catch(() => ({}));
    const plan = PLANS[String(body.plan || '3months')] ? String(body.plan || '3months') : '3months';
    const planDef = PLANS[plan];

    const txRef = 'R3X-' + crypto.randomUUID();
    const appUrl = (req.headers.get('X-Base44-App-Url') || 'https://rexai.base44.app').replace(/\/+$/, '');

    const pass = await base44.asServiceRole.entities.PremiumPass.create({
      user_email: user.email,
      tx_ref: txRef,
      amount: planDef.price,
      plan,
      currency: CURRENCY,
      status: 'pending',
    });

    const res = await fetch('https://api.flutterwave.com/v3/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + secretKey },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        tx_ref: txRef,
        amount: planDef.price,
        currency: CURRENCY,
        redirect_url: appUrl + '/upgrade',
        customer: {
          email: user.email,
          name: user.full_name || 'R3X user',
        },
        customizations: {
          title: 'R3X Premium',
          description: planDef.description,
        },
        meta: { plan },
      }),
    });
    const data = await res.json().catch(() => null);

    if (!res.ok || !data || data.status !== 'success' || !data.data || !data.data.link) {
      return Response.json({
        error: 'payment_init_failed',
        message: (data && data.message) || 'Flutterwave rejected the payment request.',
      }, { status: 502 });
    }

    return Response.json({ link: data.data.link, tx_ref: txRef, pass_id: pass.id });
  } catch (error) {
    return Response.json({ error: 'server_error', message: error.message }, { status: 500 });
  }
}