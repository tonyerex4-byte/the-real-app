import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { isPremiumUser } from '../../shared/premium.ts';

const MAX_PROMPT = 1000;
const TYPES = ['image', 'video', 'voice', 'photoedit'];

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    // Studio is open to everyone — no sign-in required.
    const user = await base44.auth.me().catch(() => null);

    const body = await req.json().catch(() => ({}));
    const type = String(body.type || '');
    const prompt = String(body.prompt || '').trim();
    if (TYPES.indexOf(type) === -1) return Response.json({ error: 'invalid_type' }, { status: 400 });
    // Video generation is premium-only; image and voice stay free.
    if (type === 'video') {
      const premium = user ? await isPremiumUser(base44, user) : false;
      if (!premium) {
        return Response.json({ error: 'premium_required', message: 'Video generation is a premium feature — upgrade to unlock it.' }, { status: 403 });
      }
    }
    if (!prompt) return Response.json({ error: 'empty_prompt' }, { status: 400 });
    if (prompt.length > MAX_PROMPT) {
      return Response.json({ error: 'prompt_too_long', max: MAX_PROMPT }, { status: 400 });
    }

    const core = base44.asServiceRole.integrations.Core;
    const image_uri = typeof body.image_uri === 'string' ? body.image_uri : '';
    if (type === 'photoedit' && !image_uri) {
      return Response.json({ error: 'missing_image', message: 'Upload a photo first.' }, { status: 400 });
    }
    let result;
    if (type === 'image') {
      result = await core.GenerateImage({ prompt: 'High quality, detailed, professional: ' + prompt });
    } else if (type === 'photoedit') {
      const signed = await core.CreateFileSignedUrl({ file_uri: image_uri, expires_in: 600 });
      result = await core.GenerateImage({
        prompt: 'Edit the attached photo as follows, keep the same subject where possible: ' + prompt,
        existing_image_urls: [signed.signed_url],
      });
    } else if (type === 'video') {
      result = await core.GenerateVideo({ prompt });
    } else {
      result = await core.GenerateSpeech({ text: prompt });
    }

    const url = result && result.url;
    if (!url) return Response.json({ error: 'generation_failed' }, { status: 502 });

    // Signed-in users keep a gallery in their account; guests get the result only.
    let id = null;
    if (user) {
      const asset = await base44.entities.MediaAsset.create({ type, prompt, url });
      id = asset.id;
    }
    return Response.json({ id, type, prompt, url });
  } catch (error) {
    return Response.json({ error: 'server_error', message: error.message }, { status: 500 });
  }
}