import R3XLogo from '@/components/R3XLogo';

const SUGGESTIONS = [
  'What can you help me with?',
  'Explain a complex idea simply',
  'Brainstorm ideas with me',
];

export default function EmptyChat({ onSuggestion }) {
  return (
    <div className="flex flex-col items-center pt-8 text-center sm:pt-14">
      <R3XLogo className="logo-glow h-24 w-24 animate-glow-pulse" glow />
      <h1 className="font-display mt-6 text-2xl font-bold tracking-wide">Hey, I'm R3X.</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Ask me anything — ideas, explanations, writing, code.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => onSuggestion(s)}
            className="rounded-full border border-border px-4 py-2 text-xs text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground sm:text-sm"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}