import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { isPremiumUser } from '../../shared/premium.ts';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    // Guests can use the free studio tools.
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ premium: false, isAdmin: false });

    const premium = await isPremiumUser(base44, user);
    return Response.json({ premium, isAdmin: user.role === 'admin' });
  } catch (error) {
    return Response.json({ error: 'server_error', message: error.message }, { status: 500 });
  }
}