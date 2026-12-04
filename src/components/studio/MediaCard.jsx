import { Image as ImageIcon, Video, AudioLines } from 'lucide-react';
import { Image } from '@/components/ui/image';

const TYPE_META = {
  image: { icon: ImageIcon, label: 'Picture' },
  video: { icon: Video, label: 'Video' },
  voice: { icon: AudioLines, label: 'Voice' },
  music: { icon: AudioLines, label: 'Music' },
};

export default function MediaCard({ asset }) {
  const meta = TYPE_META[asset.type] || TYPE_META.image;
  const Icon = meta.icon;
  return (
    <div className="panel overflow-hidden">
      <div className="flex items-center gap-2 border-b border-border px-3 py-2 text-xs text-muted-foreground">
        <Icon className="h-3.5 w-3.5 text-primary" />
        <span className="font-display tracking-widest uppercase">{meta.label}</span>
        <div className="ml-auto flex items-center gap-3">
          {(asset.type === 'music' || asset.type === 'voice') && (
            <a href={asset.url} download className="text-primary hover:underline">Download</a>
          )}
          <a href={asset.url} target="_blank" rel="noreferrer" className="text-primary hover:underline">
            Open
          </a>
        </div>
      </div>
      <div className="bg-black/40">
        {asset.type === 'image' && (
          <Image src={asset.url} alt={asset.prompt} className="max-h-80 w-full" />
        )}
        {asset.type === 'video' && (
          <video src={asset.url} controls className="max-h-80 w-full" />
        )}
        {(asset.type === 'voice' || asset.type === 'music') && (
          <div className="p-4">
            <audio src={asset.url} controls className="w-full" />
          </div>
        )}
      </div>
      <p className="px-3 py-2 text-xs text-muted-foreground line-clamp-2">{asset.prompt}</p>
    </div>
  );
}