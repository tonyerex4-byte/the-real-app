import { useEffect, useState } from 'react';
import { Download, FileText, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';

// Renders a message attachment: images inline, audio with a player,
// anything else as a download link. Private files are opened via a
// short-lived signed URL.
export default function AttachmentView({ message }) {
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);
  const uri = message.attachment_uri;

  useEffect(() => {
    if (!uri) return undefined;
    let live = true;
    setUrl(null);
    setFailed(false);
    base44.integrations.Core.CreateFileSignedUrl({ file_uri: uri, expires_in: 3600 })
      .then((r) => {
        if (!live) return;
        if (r && r.signed_url) setUrl(r.signed_url);
        else setFailed(true);
      })
      .catch(() => {
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
  }, [uri]);

  if (!uri) return null;
  const type = message.attachment_type || '';

  if (type.startsWith('image')) {
    return url ? (
      <a href={url} target="_blank" rel="noreferrer" className="mb-1.5 block">
        <img src={url} alt={message.attachment_name || 'Shared image'} className="max-h-64 rounded-lg border border-border object-contain" />
      </a>
    ) : failed ? (
      <p className="mb-1.5 text-[11px] text-muted-foreground">Image unavailable.</p>
    ) : (
      <div className="mb-1.5 flex h-24 items-center justify-center rounded-lg border border-border bg-black/20">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (type.startsWith('audio')) {
    return (
      <div className="mb-1.5">
        {url ? (
          <audio src={url} controls className="w-full max-w-xs" />
        ) : failed ? (
          <p className="text-[11px] text-muted-foreground">Audio unavailable.</p>
        ) : (
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        )}
      </div>
    );
  }

  return (
    <div className="mb-1.5">
      {url ? (
        <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline">
          <Download className="h-3.5 w-3.5" /> {message.attachment_name || 'Download file'}
        </a>
      ) : failed ? (
        <p className="text-[11px] text-muted-foreground">File unavailable.</p>
      ) : (
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <FileText className="h-3.5 w-3.5" /> {message.attachment_name || 'Attachment'}
        </span>
      )}
    </div>
  );
}