import { useEffect, useRef, useState } from 'react';
import { Download, Loader2, Mic, Save, Square, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';

const MAX_RECORD_SECONDS = 120;

function formatSeconds(s) {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m + ':' + String(r).padStart(2, '0');
}

export default function VoiceBooth({ onSaved }) {
  const { toast } = useToast();
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [takes, setTakes] = useState([]); // { id, blob, url, seconds, name, saved, saving }
  const [error, setError] = useState('');
  const recRef = useRef(null);
  const timerRef = useRef(null);
  const counterRef = useRef(0);

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (recRef.current && recRef.current.state !== 'inactive') recRef.current.stop();
  }, []);

  const stopRecording = () => {
    if (recRef.current && recRef.current.state !== 'inactive') recRef.current.stop();
    if (timerRef.current) clearInterval(timerRef.current);
    setRecording(false);
  };

  const startRecording = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      const rec = new MediaRecorder(stream);
      counterRef.current += 1;
      const takeId = counterRef.current;
      let recorded = 0;
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
        setTakes((ts) => [
          {
            id: takeId,
            blob,
            url: URL.createObjectURL(blob),
            seconds: recorded,
            name: 'Take ' + takeId,
            saved: false,
            saving: false,
          },
          ...ts,
        ]);
      };
      recRef.current = rec;
      setSeconds(0);
      rec.start();
      setRecording(true);
      timerRef.current = setInterval(() => {
        recorded += 1;
        setSeconds((s) => {
          if (s + 1 >= MAX_RECORD_SECONDS) stopRecording();
          return s + 1;
        });
      }, 1000);
    } catch (e) {
      setError('Microphone access is needed to record your voice.');
    }
  };

  const saveTake = async (take) => {
    setTakes((ts) => ts.map((t) => (t.id === take.id ? { ...t, saving: true } : t)));
    try {
      const file = new File([take.blob], 'r3x-voice-' + take.id + '.webm', { type: take.blob.type || 'audio/webm' });
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      if (onSaved) onSaved({ type: 'voice', prompt: 'Voice recording — R3X Voice Booth', url: file_url });
      setTakes((ts) => ts.map((t) => (t.id === take.id ? { ...t, saved: true, saving: false } : t)));
      toast({ title: 'Saved', description: 'Your recording is in Your creations below.' });
    } catch (e) {
      setTakes((ts) => ts.map((t) => (t.id === take.id ? { ...t, saving: false } : t)));
      toast({ title: 'Save failed', description: 'The take still plays above — try saving again.', variant: 'destructive' });
    }
  };

  const removeTake = (take) => {
    URL.revokeObjectURL(take.url);
    setTakes((ts) => ts.filter((t) => t.id !== take.id));
  };

  return (
    <div>
      <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border px-4 py-8">
        <button
          onClick={recording ? stopRecording : startRecording}
          className={`flex h-16 w-16 items-center justify-center rounded-full border-2 transition-colors ${
            recording ? 'border-destructive bg-destructive/10 text-destructive' : 'border-primary/60 bg-primary/10 text-primary hover:bg-primary/20'
          }`}
          aria-label={recording ? 'Stop recording' : 'Start recording'}
        >
          {recording ? <Square className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
        </button>
        <div className="text-center">
          <p className="font-display text-sm tracking-widest text-foreground">
            {recording ? 'RECORDING — ' + formatSeconds(seconds) : 'READY TO RECORD'}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {recording ? 'Tap the square to stop' : 'Tap the mic to record a vocal take (up to 2 minutes)'}
          </p>
        </div>
      </div>
      {error && <p className="mt-2 text-center text-[11px] text-destructive">{error}</p>}

      {takes.length > 0 && (
        <div className="mt-4 flex flex-col gap-3">
          {takes.map((t) => (
            <div key={t.id} className="rounded-lg border border-border bg-black/40 p-3">
              <div className="mb-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span className="font-display tracking-widest uppercase">{t.name} · {formatSeconds(t.seconds)}</span>
                <div className="flex items-center gap-2">
                  <a href={t.url} download={'r3x-' + t.name.toLowerCase().replace(/\s/g, '-') + '.webm'} className="inline-flex items-center gap-1 text-primary hover:underline">
                    <Download className="h-3.5 w-3.5" /> Download
                  </a>
                  {!t.saved && (
                    <button onClick={() => saveTake(t)} disabled={t.saving} className="inline-flex items-center gap-1 text-primary hover:underline disabled:opacity-50">
                      {t.saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Save
                    </button>
                  )}
                  <button onClick={() => removeTake(t)} className="rounded p-1 text-muted-foreground hover:text-destructive" aria-label="Delete take">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <audio src={t.url} controls className="w-full" />
              {t.saved && <p className="mt-1 text-[11px] text-primary">Saved to your gallery.</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}