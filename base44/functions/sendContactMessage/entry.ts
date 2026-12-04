import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

const RATE_WINDOW_MINUTES = 10;
const RATE_MAX = 3;

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));

    const name = String(body.name || '').trim().slice(0, 80);
    const email = String(body.email || '').trim().slice(0, 120);
    const subject = String(body.subject || '').trim().slice(0, 120);
    const message = String(body.message || '').trim().slice(0, 2000);

    if (!name || !subject || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return Response.json(
        { ok: false, message: 'Please provide your name, a valid email address, a subject and a message.' },
        { status: 400 }
      );
    }

    const since = new Date(Date.now() - RATE_WINDOW_MINUTES * 60 * 1000).toISOString();
    const recent = await base44.asServiceRole.entities.ContactMessage.filter(
      { email, created_date: { $gte: since } },
      { limit: RATE_MAX }
    );
    if (recent.items.length >= RATE_MAX) {
      return Response.json(
        { ok: false, message: 'Several messages were already sent from this address. Please wait a few minutes.' },
        { status: 429 }
      );
    }

    const record = await base44.asServiceRole.entities.ContactMessage.create({
      name,
      email,
      subject,
      message,
      status: 'new',
    });

    try {
      const users = await base44.asServiceRole.entities.User.list();
      const admins = users
        .filter((u) => u.role === 'admin' && u.email)
        .map((u) => u.email)
        .join(',');
      if (admins) {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: admins,
          subject: '[R3X contact] ' + subject,
          body:
            'New message from the R3X contact form\n\n' +
            'Name: ' + name + '\n' +
            'Email: ' + email + '\n' +
            'Subject: ' + subject + '\n\n' +
            message + '\n',
        });
      }
    } catch (e) {
      // The message is already stored; a failed notification should not fail the submission.
    }

    return Response.json({ ok: true, id: record.id });
  } catch (error) {
    return Response.json(
      { ok: false, message: 'Your message could not be sent. Please try again.' },
      { status: 500 }
    );
  }
}