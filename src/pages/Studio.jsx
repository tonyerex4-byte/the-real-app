import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Image as ImageIcon, Video, Music, Wand2, Loader2, Zap, PenTool, Mic } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import MediaCard from '@/components/studio/MediaCard';
import MusicCreator from '@/components/studio/MusicCreator';
import PhotoEditor from '@/components/studio/PhotoEditor';
import VoiceBooth from '@/components/studio/VoiceBooth';
import { useUsage } from '@/hooks/useUsage';
import { listMedia, addMedia } from '@/lib/localStore';
import { renderVideo } from '@/lib/videoJob';
import MobileTabBar from '@/components/nav/MobileTabBar';

const TABS = [
  { key: 'image', label: 'Picture', icon: ImageIcon, free: true, placeholder: 'Describe the picture — e.g. a neon cyberpunk city skyline at night' },
  { key: 'photoedit', label: 'Photo Lab', icon: PenTool, free: true },
  { key: 'voice', label: 'Voice', icon: Mic, free: true },
  { key: 'video', label: 'Video', icon: Video, placeholder: 'Describe your 30-second video — e.g. a glowing robot walking through a futuristic market' },
  { key: 'music', label: 'Music', icon: Music },
];

export default function Studio() {
  const { toast } = useToast();
  const { premiumUntil, isAdmin, loading: usageLoading } = useUsage();
  const premium = Boolean(premiumUntil) || isAdmin;
  const [tab, setTab] = useState('image');
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [stage, setStage] = useState('');
  const [assets, setAssets] = useState(() => listMedia());

  // Creations are kept on this device — no account needed.
  const refreshAssets = () => setAssets(listMedia());

  const saveAsset = (asset) => {
    if (!asset) return;
    addMedia(asset);
    refreshAssets();
  };

  const generateStill = async (text) => {
    const res = await base44.functions.invoke('generateMedia', { type: tab, prompt: text });
    const asset = res.data;
    if (!asset || !asset.url) throw new Error('Please try again.');
    return asset.url;
  };

  const generate = async () => {
    const text = prompt.trim();
    if (!text || generating) return;
    setGenerating(true);
    setStage('');
    try {
      const url = tab === 'video'
        ? await renderVideo(text, (secs) => setStage(`Rendering your 30-second video… ${secs}s elapsed`))
        : await generateStill(text);
      saveAsset({ type: tab, prompt: text, url });
      setPrompt('');
      toast({ title: 'Generated', description: 'Your ' + TABS.find((t) => t.key === tab).label.toLowerCase() + ' is ready.' });
    } catch (e) {
      const d = e.response && e.response.data;
      toast({ title: 'Generation failed', description: (d && d.message) || e.message || 'Please try again.', variant: 'destructive' });
    } finally {
      setGenerating(false);
      setStage('');
    }
  };

  if (usageLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  const tabs = TABS.filter((t) => premium || t.free);
  const activeTab = TABS.find((t) => t.key === tab);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 py-8 pb-24 md:pb-8">
      <div className="mb-6 flex items-center gap-3">
        <Link to="/chat" className="inline-flex"><Button variant="outline" size="icon" aria-label="Back to chat"><ArrowLeft className="h-4 w-4" /></Button></Link>
        <h1 className="font-display text-xl font-bold tracking-wide">R3X Studio</h1>
        {premiumUntil && (
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-accent/50 bg-accent/10 px-3 py-1 text-xs text-accent">
            <Zap className="h-3.5 w-3.5" /> Premium — Music &amp; Video
          </span>
        )}
      </div>

      <div className="panel p-5 sm:p-6">
        <div className="flex gap-1 rounded-xl border border-border/70 bg-secondary/50 p-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              aria-pressed={tab === t.key}
              className={`flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg px-1.5 py-2 text-[11px] font-medium leading-none transition-colors sm:gap-2 sm:px-3 sm:text-sm ${
                tab === t.key
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <t.icon className="hidden h-4 w-4 shrink-0 sm:block" />
              <span className="truncate">{t.label}</span>
            </button>
          ))}
        </div>

        {tab === 'music' ? (
          <MusicCreator onSaved={saveAsset} />
        ) : tab === 'photoedit' ? (
          <PhotoEditor onSaved={saveAsset} />
        ) : tab === 'voice' ? (
          <VoiceBooth onSaved={saveAsset} />
        ) : (
          <>
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={activeTab.placeholder}
              rows={3}
              maxLength={1000}
              className="mt-4 resize-none"
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-[11px] text-muted-foreground">{prompt.length}/1000</span>
              <Button className="btn-neon px-5 py-2.5 text-sm" onClick={generate} disabled={generating || !prompt.trim()}>
                {generating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                {generating ? 'Generating…' : 'Generate'}
              </Button>
            </div>
            {generating && tab === 'video' && (
              <p className="mt-2 text-center text-[11px] text-muted-foreground">
                {stage || 'Rendering your 30-second video — this can take a few minutes, keep this tab open.'}
              </p>
            )}
          </>
        )}
      </div>

      <h2 className="font-display mt-8 mb-3 text-sm font-bold tracking-widest text-muted-foreground uppercase">Your creations</h2>
      {assets.length === 0 ? (
        <p className="panel p-6 text-center text-sm text-muted-foreground">Nothing here yet — generate, edit or record your first creation above.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {assets.map((a) => (
            <MediaCard key={a.id} asset={a} />
          ))}
        </div>
      )}
      <MobileTabBar />
    </div>
  );
}