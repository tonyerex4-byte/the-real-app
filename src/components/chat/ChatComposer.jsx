import { useEffect, useRef, useState } from 'react';
import { FileAudio, FileText, Image as ImageIcon, Mic, Paperclip, SendHorizonal, Square, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { uploadPrivateWithProgress } from '@/lib/upload';

const MAX_UPLOAD = 20 * 1024 * 1024; // 20 MB
const MAX_RECORD_SECONDS = 60;

function formatSeconds(s) {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m + ':' + String(r).padStart(2, '0');
}

export default function ChatComposer({ value, onChange, onSend, disabled }) {
  const [attachment, setAttachment] = useState(null); // { uri, name, type, size, kind }
  const [upload, setUpload] = useState(null); // { name, progress }
  const [recording, setRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const [transcribing, setTranscribing] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef(null);
  const recRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (recRef.current && recRef.current.state !== 'inactive') recRef.current.stop();
  }, []);

  const handleFile = async (file, kind) => {
    setError('');
    if (!file) return;
    if (file.size > MAX_UPLOAD) {
      setError('File is too large — the limit is 20 MB.');
      return;
    }
    setUpload({ name: file.name, progress: 0 });
    try {
      const { file_uri } = await uploadPrivateWithProgress(file, (p) =>
        setUpload((u) => (u ? { ...u, progress: p } : u))
      );
      setAttachment({ uri: file_uri, name: file.name, type: file.type, size: file.size, kind });
      if (kind === 'audio') await transcribeVoiceNote(file_uri);
    } catch (e) {
      setError(e.message || 'Upload failed.');
    } finally {
      setUpload(null);
    }
  };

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
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
        const file = new File([blob], 'voice-note-' + Date.now() + '.webm', { type: blob.type || 'audio/webm' });
        handleFile(file, 'audio');
      };
      recRef.current = rec;
      setRecSeconds(0);
      rec.start();
      setRecording(true);
      timerRef.current = setInterval(() => {
        setRecSeconds((s) => {
          if (s + 1 >= MAX_RECORD_SECONDS) stopRecording();
          return s + 1;
        });
      }, 1000);
    } catch (e) {
      setError('Microphone access is needed to record voice notes.');
    }
  };

  const transcribeVoiceNote = async (file_uri) => {
    setTranscribing(true);
    try {
      const res = await base44.functions.invoke('transcribeVoiceNote', { file_uri });
      const text = (res.data && res.data.transcript) || '';
      if (text) onChange(value ? value.replace(/\s+$/, '') + ' ' + text : text);
    } catch (e) {
      setError(e.message || 'Could not convert the voice note to text.');
    } finally {
      setTranscribing(false);
    }
  };

  const removeAttachment = () => setAttachment(null);

  const submit = () => {
    if (disabled || upload || recording || transcribing) return;
    if (attachment) {
      onSend(value, { attachment });
      setAttachment(null);
    } else {
      onSend();
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const AttachmentIcon = attachment
    ? attachment.kind === 'audio'
      ? FileAudio
      : attachment.type && attachment.type.startsWith('image')
        ? ImageIcon
        : FileText
    : null;

  return (
    <div className="composer-safe border-t border-border bg-background/40 px-3 pt-3 sm:px-4 sm:pt-4">
      <div className="mx-auto max-w-3xl">
        {upload && (
          <div className="panel mb-2 px-3 py-2">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span className="truncate">Uploading {upload.name}…</span>
              <span>{upload.progress}%</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary transition-all duration-200" style={{ width: upload.progress + '%' }} />
            </div>
          </div>
        )}

        {attachment && !upload && (
          <div className="panel mb-2 flex items-center gap-2 px-3 py-2">
            <AttachmentIcon className="h-4 w-4 shrink-0 text-primary" />
            <span className="min-w-0 flex-1 truncate text-xs text-foreground">{attachment.name}</span>
            <span className="shrink-0 text-[11px] text-muted-foreground">{Math.round(attachment.size / 1024)} KB</span>
            <button onClick={removeAttachment} className="rounded p-1 text-muted-foreground hover:text-destructive" aria-label="Remove attachment">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {transcribing && (
          <div className="panel mb-2 flex items-center gap-2 px-3 py-2">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-primary" />
            <span className="flex-1 text-xs text-muted-foreground">Converting voice note to text…</span>
          </div>
        )}

        {recording && (
          <div className="panel mb-2 flex items-center gap-2 px-3 py-2">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-destructive" />
            <span className="flex-1 text-xs text-foreground">Recording voice note — {formatSeconds(recSeconds)}</span>
            <button onClick={stopRecording} className="btn-neon inline-flex items-center gap-1.5 px-3 py-1.5 text-xs" aria-label="Stop recording">
              <Square className="h-3 w-3" /> Stop
            </button>
          </div>
        )}

        <div className="panel flex items-end gap-2 p-2 transition-colors focus-within:border-primary/60">
          <button
            onClick={() => fileRef.current && fileRef.current.click()}
            disabled={disabled || Boolean(upload) || recording}
            className="h-10 w-10 shrink-0 rounded-lg p-2 text-muted-foreground transition-colors hover:text-primary disabled:opacity-40"
            aria-label="Attach a file"
          >
            <Paperclip className="h-4 w-4" />
          </button>
          <input
            ref={fileRef}
            type="file"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files && e.target.files[0];
              e.target.value = '';
              handleFile(f, 'file');
            }}
          />
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Message R3X…"
            rows={1}
            maxLength={4000}
            className="scroll-thin max-h-40 min-h-[40px] w-full resize-y bg-transparent px-2 py-2 text-sm outline-none placeholder:text-muted-foreground"
          />
          <button
            onClick={recording ? stopRecording : startRecording}
            disabled={disabled || Boolean(upload) || Boolean(attachment) || transcribing}
            className={`h-10 w-10 shrink-0 rounded-lg p-2 transition-colors disabled:opacity-40 ${
              recording ? 'text-destructive' : 'text-muted-foreground hover:text-primary'
            }`}
            aria-label={recording ? 'Stop recording' : 'Record a voice note'}
          >
            {recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>
          <button
            onClick={submit}
            disabled={disabled || (!value.trim() && !attachment) || Boolean(upload) || recording || transcribing}
            className="btn-neon h-10 w-10 shrink-0 !p-0 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Send message"
          >
            <SendHorizonal className="h-4 w-4" />
          </button>
        </div>
        {error && <p className="mt-1.5 text-center text-[11px] text-destructive">{error}</p>}
      </div>
    </div>
  );
}