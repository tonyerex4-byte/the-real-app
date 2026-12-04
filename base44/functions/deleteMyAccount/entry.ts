import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    // Delete all personal data owned by the user.
    await base44.entities.Message.deleteMany({ created_by_id: user.id });
    await base44.entities.Conversation.deleteMany({ created_by_id: user.id });
    await base44.entities.MediaAsset.deleteMany({ created_by_id: user.id });
    // PremiumPass deletion is admin-only by rule; service role cleans up this user's own passes.
    await base44.asServiceRole.entities.PremiumPass.deleteMany({ user_email: user.email });

    // Delete the account itself (the app owner's account cannot be removed).
    await base44.asServiceRole.entities.User.delete(user.id);

    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}