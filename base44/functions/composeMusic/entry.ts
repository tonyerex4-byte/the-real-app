import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { isPremiumUser } from '../../shared/premium.ts';

const MAX_BARS = 8;

const COMPOSITION_SCHEMA = {
  type: 'object',
  properties: {
    genre: { type: 'string', description: 'Short genre label, e.g. "Amapiano", "Trap", "Worship"' },
    tempo: { type: 'number', description: 'Beats per minute, 60-180' },
    bars: { type: 'integer', description: 'Number of bars, 4-8' },
    swing: { type: 'number', description: 'Swing amount 0 to 0.2, 0 for straight timing' },
    drums: {
      type: 'array',
      description: 'Drum hits. Each hit: bar (0-based), step (0-15 sixteenth notes within the bar), kind (kick, snare or hat), optional level 0-1.',
      items: {
        type: 'object',
        properties: {
          bar: { type: 'integer' },
          step: { type: 'integer' },
          kind: { type: 'string', enum: ['kick', 'snare', 'hat'] },
          level: { type: 'number' },
        },
        required: ['bar', 'step', 'kind'],
      },
    },
    notes: {
      type: 'array',
      description: 'Melodic notes. Each: bar (0-based), step (0-15), midi (absolute MIDI note number), dur (length in sixteenth steps, integer), voice (bass, pad or lead).',
      items: {
        type: 'object',
        properties: {
          bar: { type: 'integer' },
          step: { type: 'integer' },
          midi: { type: 'integer' },
          dur: { type: 'integer' },
          voice: { type: 'string', enum: ['bass', 'pad', 'lead'] },
        },
        required: ['bar', 'step', 'midi', 'dur', 'voice'],
      },
    },
  },
  required: ['genre', 'tempo', 'bars', 'drums', 'notes'],
};

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const description = String(body.description || '').trim();
    const style = String(body.style || '').trim();
    const musicalKey = String(body.key || '').trim() || 'A minor';
    const tempo = Number(body.tempo) || 105;
    if (!description && !style) {
      return Response.json({ error: 'empty_prompt' }, { status: 400 });
    }

    const premium = await isPremiumUser(base44, user);
    if (!premium) {
      return Response.json({ error: 'premium_required', message: 'Music creation is a premium feature — upgrade to unlock it.' }, { status: 403 });
    }

    const prompt = [
      'You are an expert music producer and composer.',
      'Compose an instrumental loop of ' + MAX_BARS + ' bars or fewer in ' + musicalKey + ' at about ' + tempo + ' BPM.',
      style ? 'Requested style: ' + style + '.' : '',
      description ? 'Description from the listener: ' + description + '.' : '',
      'Write a full arrangement that matches the style: a realistic drum pattern (kick, snare, hats — steps 0-15 per bar, hats usually on even steps), a bass line (MIDI 36-55) that locks with the kick, chord pads (each chord as its chord tones, dur about 16 steps, MIDI 55-72), and a short catchy lead melody (MIDI 60-84) with rests.',
      'Keep it musical and varied across the bars, not the same note every step.',
      'Return only the JSON.',
    ].filter(Boolean).join(' ');

    const core = base44.asServiceRole.integrations.Core;
    const res = await core.InvokeLLM({ prompt, response_json_schema: COMPOSITION_SCHEMA });

    const comp = res && typeof res === 'object' ? res : null;
    if (!comp || !Array.isArray(comp.drums) || !Array.isArray(comp.notes)) {
      return Response.json({ error: 'composition_failed' }, { status: 502 });
    }

    return Response.json({
      genre: String(comp.genre || style || 'Track'),
      tempo: Math.min(180, Math.max(60, Number(comp.tempo) || tempo)),
      bars: Math.min(MAX_BARS, Math.max(2, Number(comp.bars) || 4)),
      swing: Math.min(0.2, Math.max(0, Number(comp.swing) || 0)),
      drums: comp.drums,
      notes: comp.notes,
    });
  } catch (error) {
    return Response.json({ error: 'server_error', message: error.message }, { status: 500 });
  }
}