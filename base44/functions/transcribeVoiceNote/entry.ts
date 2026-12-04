import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const { file_uri } = await req.json().catch(() => ({}));
    if (!file_uri || typeof file_uri !== 'string' || file_uri.length > 500) {
      return Response.json({ error: 'file_uri is required' }, { status: 400 });
    }

    const signed = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({ file_uri, expires_in: 600 });
    const transcript = await base44.asServiceRole.integrations.Core.TranscribeAudio({ audio_url: signed.signed_url });

    return Response.json({ transcript });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}