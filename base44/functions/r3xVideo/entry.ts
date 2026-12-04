import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import OpenAI from 'npm:openai@6.45.0';
import { isPremiumUser } from '../../shared/premium.ts';

const MODEL = 'wan_3';
const SECONDS = 30;
const MAX_PROMPT = 1000;

// Long-running video job: create returns an id, the client polls retrieve.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    const body = await req.json().catch(() => ({}));
    const action = String(body.action || '');

    if (action !== 'create' && action !== 'retrieve') {
      return Response.json({ error: 'invalid_action' }, { status: 400 });
    }

    const { baseURL, token, headers } = base44.asServiceRole.aiGateway.connection();
    const videos = new OpenAI({ baseURL, apiKey: token, defaultHeaders: headers }).videos;

    if (action === 'create') {
      const premium = user ? await isPremiumUser(base44, user) : false;
      if (!premium) {
        return Response.json(
          { error: 'premium_required', message: 'Video generation is a premium feature — upgrade to unlock it.' },
          { status: 403 }
        );
      }
      const prompt = String(body.prompt || '').trim();
      if (!prompt) return Response.json({ error: 'empty_prompt' }, { status: 400 });
      if (prompt.length > MAX_PROMPT) {
        return Response.json({ error: 'prompt_too_long', max: MAX_PROMPT }, { status: 400 });
      }

      const job = await videos.create(
        {
          model: MODEL,
          prompt,
          seconds: SECONDS,
          aspect_ratio: '16:9',
          resolution: '720p',
          generate_audio: true,
        },
        { maxRetries: 0 }
      );
      return Response.json({ id: job.id, status: job.status }, { status: 202 });
    }

    const videoId = String(body.videoId || '');
    if (!videoId) return Response.json({ error: 'missing_video_id' }, { status: 400 });
    const video = await videos.retrieve(videoId);
    return Response.json({
      id: video.id,
      status: video.status,
      url: video.url || null,
      error: video.error && video.error.message ? video.error.message : null,
    });
  } catch (error) {
    return Response.json({ error: 'server_error', message: error.message }, { status: 500 });
  }
}