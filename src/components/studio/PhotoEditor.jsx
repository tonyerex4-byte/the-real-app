import { useEffect, useState } from 'react';
import { Download, ImagePlus, Loader2, Upload, Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';

const MAX_UPLOAD = 20 * 1024 * 1024; // 20 MB
const IDEAS = [
  'Retouch this photo and make it look professional',
  'Reimagine this photo as a neon cyberpunk scene',
  'Enhance the lighting and colors for a cinematic look',
  'Turn this photo into a dramatic black-and-white portrait',
];

export default function PhotoEditor({ onSaved }) {
  const { toast } = useToast();
  const [file, setFile] = useState(null); // { uri, name, previewUrl }
  const [uploading, setUploading] = useState(0);
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState(null); // { url, prompt }

  useEffect(() => () => {
    if (file && file.previewUrl) URL.revokeObjectURL(file.previewUrl);
  }, [file]);

  const pickFile = async (f) => {
    if (!f) return;
    if (!f.type.startsWith('image')) {
      toast({ title: 'Not an image', description: 'Choose a JPG or PNG photo.', variant: 'destructive' });
      return;
    }
    if (f.size > MAX_UPLOAD) {
      toast({ title: 'Too large', description: 'Photos must be 20 MB or less.', variant: 'destructive' });
      return;
    }
    const previewUrl = URL.createObjectURL(f);
    setFile({ uri: null, name: f.name, previewUrl });
    setResult(null);
    setUploading(1);
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file: f });
      setFile({ uri: file_uri, name: f.name, previewUrl });
      setUploading(0);
    } catch (e) {
      setFile(null);
      setUploading(0);
      toast({ title: 'Upload failed', description: 'Please try again.', variant: 'destructive' });
    }
  };

  const enhance = async () => {
    if (!file || !file.uri || !prompt.trim() || generating) return;
    setGenerating(true);
    try {
      const res = await base44.functions.invoke('generateMedia', {
        type: 'photoedit',
        prompt: prompt.trim(),
        image_uri: file.uri,
      });
      const asset = res.data;
      if (asset && asset.url) {
        setResult(asset);
        if (onSaved) onSaved({ type: 'image', prompt: prompt.trim(), url: asset.url });
        toast({ title: 'Done', description: 'Your AI-edited photo is ready and saved.' });
      } else {
        toast({ title: 'Edit failed', description: 'Please try again.', variant: 'destructive' });
      }
    } catch (e) {
      const d = e.response && e.response.data;
      toast({ title: 'Edit failed', description: (d && d.message) || 'Please try again.', variant: 'destructive' });
    } finally {
      setGenerating(false);
    }
  };

  const download = () => {
    if (!result) return;
    const a = document.createElement('a');
    a.href = result.url;
    a.download = 'r3x-ai-photo-' + Date.now() + '.jpg';
    a.target = '_blank';
    a.click();
  };

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border px-4 py-8 text-center transition-colors hover:border-primary/50">
            {file && file.previewUrl ? (
              <img src={file.previewUrl} alt="Your photo" className="max-h-48 rounded-md" />
            ) : (
              <>
                <Upload className="h-6 w-6 text-primary" />
                <span className="text-sm text-foreground">Choose a photo</span>
                <span className="text-[11px] text-muted-foreground">JPG or PNG, up to 20 MB</span>
              </>
            )}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; pickFile(f); }} />
          </label>
          {uploading > 0 && (
            <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading…</p>
          )}
        </div>

        {result ? (
          <div className="rounded-lg border border-primary/40 bg-primary/5 p-2">
            <img src={result.url} alt="AI edited result" className="max-h-48 w-full rounded-md object-contain" />
            <div className="mt-2 flex items-center justify-between px-1">
              <span className="text-[11px] text-muted-foreground">AI result</span>
              <Button variant="outline" size="sm" onClick={download}><Download className="mr-1.5 h-3.5 w-3.5" /> Download</Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-lg border border-border bg-black/30 px-4 py-8 text-center">
            <ImagePlus className="h-6 w-6 text-muted-foreground" />
            <span className="mt-2 text-sm text-muted-foreground">Your AI-edited photo appears here</span>
          </div>
        )}
      </div>

      <div className="mt-4">
        <Textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Tell the AI what to do — e.g. enhance the lighting, remove the background, make it neon cyberpunk…"
          rows={2}
          maxLength={1000}
          className="resize-none"
        />
        <div className="mt-2 flex flex-wrap gap-2">
          {IDEAS.map((idea) => (
            <button key={idea} onClick={() => setPrompt(idea)} className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground">
              {idea}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-end gap-3">
        <Button className="btn-neon px-5 py-2.5 text-sm" onClick={enhance} disabled={!file || !file.uri || !prompt.trim() || generating}>
          {generating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
          {generating ? 'Enhancing…' : 'Enhance with AI'}
        </Button>
      </div>
    </div>
  );
}