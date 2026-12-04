import React, { useEffect, useState } from "react";
import { WifiOff, RefreshCw, Zap } from "lucide-react";

export default function OfflinePage() {
  const [offline, setOffline] = useState(typeof navigator !== "undefined" && !navigator.onLine);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    const goOffline = () => setOffline(true);
    const goOnline = () => setOffline(false);
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
    };
  }, []);

  const handleRetry = async () => {
    setRetrying(true);
    try {
      await fetch(window.location.origin + "/favicon.ico", { method: "HEAD", cache: "no-store" });
    } catch (e) {
      // still offline
    }
    setOffline(!navigator.onLine);
    setRetrying(false);
  };

  if (!offline) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#050510] px-6 text-center select-none">
      <div className="absolute inset-0 pointer-events-none opacity-40">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-cyan-500/10 blur-[120px]"></div>
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full bg-fuchsia-500/10 blur-[120px]"></div>
      </div>

      <div className="relative">
        <div className="w-24 h-24 rounded-3xl border border-cyan-400/40 bg-cyan-500/10 flex items-center justify-center shadow-[0_0_40px_rgba(34,211,238,0.35)] animate-pulse">
          <WifiOff className="w-12 h-12 text-cyan-400" />
        </div>
      </div>

      <h1 className="relative mt-8 text-3xl md:text-4xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500">
        NO CONNECTION
      </h1>
      <p className="relative mt-3 max-w-sm text-slate-400 text-sm md:text-base leading-relaxed">
        R3X can't reach the network right now. Check your internet connection — everything will resume automatically once you're back online.
      </p>

      <div className="relative mt-8 flex items-center gap-2 text-xs text-slate-500 uppercase tracking-[0.3em]">
        <Zap className="w-3.5 h-3.5 text-fuchsia-500" />
        <span>R3X Offline Mode</span>
      </div>

      <button
        onClick={handleRetry}
        disabled={retrying}
        className="relative mt-8 inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-cyan-400/50 bg-cyan-500/10 text-cyan-300 font-medium tracking-wide hover:bg-cyan-500/20 hover:shadow-[0_0_25px_rgba(34,211,238,0.35)] transition-all disabled:opacity-50"
      >
        <RefreshCw className={`w-4 h-4 ${retrying ? "animate-spin" : ""}`} />
        {retrying ? "Scanning network..." : "Retry Connection"}
      </button>
    </div>
  );
}