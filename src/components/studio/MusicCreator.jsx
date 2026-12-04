import { useState } from 'react';
import { Loader2, Music, Download, Check, Plus } from 'lucide-react';

const STYLE_PRESETS = ['Amapiano', 'Afrobeat', 'Trap', 'Lo-fi', 'Worship', 'Dance', 'Jazz', 'Cinematic'];
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}

function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

function makeNoise(ctx) {
  const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

function playKick(ctx, out, t) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, t);
  osc.frequency.exponentialRampToValueAtTime(45, t + 0.12);
  g.gain.setValueAtTime(0.9, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + 0.4);
}

function playSnare(ctx, out, noiseBuf, t, level) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 1800;
  bp.Q.value = 0.8;
  const g = ctx.createGain();
  g.gain.setValueAtTime(level, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
  src.connect(bp).connect(g).connect(out);
  src.start(t);
  src.stop(t + 0.25);
}

function playHat(ctx, out, noiseBuf, t, level) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 7000;
  const g = ctx.createGain();
  g.gain.setValueAtTime(level, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  src.connect(hp).connect(g).connect(out);
  src.start(t);
  src.stop(t + 0.08);
}

function playBass(ctx, out, freq, t, dur) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 900;
  osc.type = 'sine';
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.5, t + 0.02);
  g.gain.setValueAtTime(0.5, t + dur * 0.7);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(lp).connect(g).connect(out);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function playPad(ctx, out, freq, t, dur) {
  [-6, 6].forEach((cents) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1400;
    osc.type = 'sawtooth';
    osc.frequency.value = freq;
    osc.detune.value = cents;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.04, t + 0.4);
    g.gain.setValueAtTime(0.04, t + dur * 0.8);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    osc.connect(lp).connect(g).connect(out);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  });
}

function playLead(ctx, out, freq, t, dur, delayNode) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.16, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, t + Math.max(0.15, dur * 0.9));
  osc.connect(g);
  g.connect(out);
  g.connect(delayNode);
  osc.start(t);
  osc.stop(t + dur + 0.1);
}

// Renders an AI-composed arrangement into an audio buffer.
async function renderComposition(comp) {
  const tempo = clamp(Math.round(comp.tempo), 60, 180);
  const bars = clamp(Math.round(comp.bars), 2, 8);
  const swing = clamp(Number(comp.swing) || 0, 0, 0.2);
  const beatDur = 60 / tempo;
  const stepDur = beatDur / 4;
  const total = bars * 4 * beatDur + 1.2;
  const ctx = new OfflineAudioContext(2, Math.ceil(total * 44100), 44100);
  const master = ctx.createGain();
  master.gain.value = 0.85;
  master.connect(ctx.destination);
  const noiseBuf = makeNoise(ctx);

  // Soft echo for the lead melody.
  const delayNode = ctx.createDelay();
  delayNode.delayTime.value = beatDur * 0.75;
  const fb = ctx.createGain();
  fb.gain.value = 0.3;
  const wet = ctx.createGain();
  wet.gain.value = 0.3;
  delayNode.connect(fb).connect(delayNode);
  delayNode.connect(wet).connect(master);

  const at = (bar, step) => bar * 4 * beatDur + step * stepDur + (step % 2 ? swing * stepDur : 0);

  (comp.drums || []).forEach((d) => {
    if (!d || d.kind === undefined) return;
    const bar = clamp(Math.round(Number(d.bar)), 0, bars - 1);
    const step = clamp(Math.round(Number(d.step)), 0, 15);
    const level = clamp(Number(d.level) || (d.kind === 'hat' ? 0.14 : 0.45), 0.02, 1);
    const t = at(bar, step);
    if (d.kind === 'kick') playKick(ctx, master, t);
    else if (d.kind === 'snare') playSnare(ctx, master, noiseBuf, t, level);
    else if (d.kind === 'hat') playHat(ctx, master, noiseBuf, t, level);
  });

  (comp.notes || []).forEach((n) => {
    if (n === null || n === undefined || Number(n.midi) === undefined) return;
    const bar = clamp(Math.round(Number(n.bar)), 0, bars - 1);
    const step = clamp(Math.round(Number(n.step)), 0, 15);
    const midi = clamp(Math.round(Number(n.midi)), 24, 96);
    const dur = clamp(Math.round(Number(n.dur)) || 4, 1, 16) * stepDur;
    const t = at(bar, step);
    if (n.voice === 'bass') playBass(ctx, master, midiToFreq(midi), t, dur);
    else if (n.voice === 'pad') playPad(ctx, master, midiToFreq(midi), t, dur);
    else if (n.voice === 'lead') playLead(ctx, master, midiToFreq(midi), t, dur, delayNode);
  });

  return ctx.startRendering();
}

function encodeWav(buffer) {
  const numCh = buffer.numberOfChannels;
  const len = buffer.length;
  const bytes = 44 + len * numCh * 2;
  const ab = new ArrayBuffer(bytes);
  const view = new DataView(ab);
  const writeStr = (off, s) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, bytes - 8, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numCh, true);
  view.setUint32(24, buffer.sampleRate, true);
  view.setUint32(28, buffer.sampleRate * numCh * 2, true);
  view.setUint16(32, numCh * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, len * numCh * 2, true);
  const chans = [];
  for (let c = 0; c < numCh; c++) chans.push(buffer.getChannelData(c));
  let off = 44;
  for (let i = 0; i < len; i++) {
    for (let c = 0; c < numCh; c++) {
      const v = Math.max(-1, Math.min(1, chans[c][i]));
      view.setInt16(off, v < 0 ? v * 0x8000 : v * 0x7fff, true);
      off += 2;
    }
  }
  return new Blob([ab], { type: 'audio/wav' });
}

export default function MusicCreator({ onSaved }) {
  const { toast } = useToast();
  const [styleText, setStyleText] = useState('');
  const [keyIdx, setKeyIdx] = useState(9); // A
  const [tempo, setTempo] = useState(105);
  const [description, setDescription] = useState('');
  const [composing, setComposing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [track, setTrack] = useState(null); // { url, genre, tempo, key, blob }

  const saveTrack = async (t) => {
    setSaving(true);
    try {
      const label = (t.genre || 'track').toLowerCase().replace(/\s/g, '-');
      const file = new File([t.blob], 'r3x-' + label + '.wav', { type: 'audio/wav' });
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      const asset = await base44.entities.MediaAsset.create({
        type: 'music',
        prompt: (t.description ? t.description + ' · ' : '') + t.genre + ' · ' + t.key + ' minor · ' + t.tempo + ' BPM',
        url: file_url,
      });
      if (onSaved) onSaved(asset);
      toast({ title: 'Saved', description: 'Your track is in Your creations below.' });
    } catch (e) {
      toast({ title: 'Save failed', description: 'The track still plays above — try saving again.', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const generate = async () => {
    if (composing || saving) return;
    setComposing(true);
    try {
      const access = await base44.functions.invoke('checkStudioAccess', {});
      if (!access.data || (!access.data.premium && !access.data.isAdmin)) {
        toast({ title: 'Premium feature', description: 'Music creation is for premium members — upgrade to unlock it.', variant: 'destructive' });
        return;
      }
      const key = NOTE_NAMES[keyIdx] + ' minor';
      const res = await base44.functions.invoke('composeMusic', {
        description: description.trim(),
        style: styleText.trim(),
        key,
        tempo,
      });
      const comp = res.data;
      if (!comp || !comp.drums || !comp.notes) {
        toast({ title: 'Composition failed', description: 'Please try again.', variant: 'destructive' });
        return;
      }
      const buffer = await renderComposition(comp);
      const blob = encodeWav(buffer);
      const next = {
        blob,
        url: URL.createObjectURL(blob),
        genre: comp.genre,
        tempo: comp.tempo,
        key: NOTE_NAMES[keyIdx],
        description: description.trim(),
      };
      setTrack(next);
      await saveTrack(next);
    } catch (e) {
      const d = e.response && e.response.data;
      toast({ title: 'Composition failed', description: (d && d.message) || 'Please try again.', variant: 'destructive' });
    } finally {
      setComposing(false);
    }
  };

  const busy = composing || saving;

  return (
    <div>
      <div>
        <label className="text-[11px] font-medium text-muted-foreground">What music do you want?</label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          maxLength={300}
          className="mt-1 resize-none"
          placeholder="Describe it in your own words — e.g. slow worship loop, funky amapiano, hard trap, energetic dance beat, soft praise groove"
        />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label className="text-[11px] font-medium text-muted-foreground">Style</label>
          <Input
            value={styleText}
            onChange={(e) => setStyleText(e.target.value)}
            placeholder="Type a style — e.g. amapiano, afrobeat, worship, trap, lo-fi"
            className="mt-1 w-full"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {STYLE_PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setStyleText(p)}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] transition-colors ${
                  styleText === p
                    ? 'border-primary/60 bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground hover:border-primary/40 hover:text-foreground'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          </div>
        <div>
          <label className="text-[11px] font-medium text-muted-foreground">Key</label>
          <Select value={NOTE_NAMES[keyIdx]} onValueChange={(v) => setKeyIdx(NOTE_NAMES.indexOf(v))}>
            <SelectTrigger className="mt-1 w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              {NOTE_NAMES.map((n) => (
                <SelectItem key={n} value={n}>{n} minor</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="mt-3">
        <label className="text-[11px] font-medium text-muted-foreground">Tempo — {tempo} BPM</label>
        <Slider value={[tempo]} min={70} max={160} step={1} onValueChange={(v) => setTempo(v[0])} className="mt-2" />
      </div>

      <div className="mt-4 flex items-center justify-end gap-3">
        <Button className="btn-neon px-5 py-2.5 text-sm" onClick={generate} disabled={busy}>
          {composing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Music className="mr-2 h-4 w-4" />}
          {composing ? 'Composing with AI…' : 'Create Track'}
        </Button>
      </div>
      {composing && (
        <p className="mt-2 text-center text-[11px] text-muted-foreground">The AI is composing your arrangement — this takes a few seconds.</p>
      )}
      {saving && (
        <p className="mt-2 text-center text-[11px] text-muted-foreground">
          <Loader2 className="mr-1 inline h-3 w-3 animate-spin" /> Saving to your library…
        </p>
      )}

      {track && (
        <div className="mt-4 rounded-lg border border-primary/30 bg-black/40 p-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="font-display tracking-widest uppercase">
              {track.genre} · {track.key} minor · {track.tempo} BPM
            </span>
            <div className="flex items-center gap-3">
              {saving ? (
                <span className="inline-flex items-center gap-1"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving…</span>
              ) : (
                <span className="inline-flex items-center gap-1 text-primary"><Check className="h-3.5 w-3.5" /> Saved</span>
              )}
              <a href={track.url} download={'r3x-' + (track.genre || 'track').toLowerCase().replace(/\s/g, '-') + '.wav'} className="inline-flex items-center gap-1 text-primary hover:underline">
                <Download className="h-3.5 w-3.5" /> Download
              </a>
            </div>
          </div>
          <audio src={track.url} controls className="w-full" />
          <div className="mt-3 flex justify-end">
            <Button variant="outline" size="sm" onClick={() => setTrack(null)} disabled={busy}>
              <Plus className="mr-1 h-3.5 w-3.5" /> New track
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}