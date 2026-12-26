"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

type YTPlayer = {
  mute: () => void;
  unMute: () => void;
  setVolume: (volume: number) => void;
  playVideo: () => void;
};

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLIFrameElement,
        options: { events?: { onReady?: (event: { target: YTPlayer }) => void } },
      ) => YTPlayer;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

export function StoryVideo({ videoId }: { videoId: string }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const [muted, setMuted] = useState(true);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    if (!origin) return;
    let cancelled = false;

    function attachPlayer() {
      if (cancelled || !iframeRef.current || !window.YT?.Player || playerRef.current) return;
      playerRef.current = new window.YT.Player(iframeRef.current, {
        events: {
          onReady: (event) => {
            event.target.mute();
            event.target.playVideo();
          },
        },
      });
    }

    if (window.YT?.Player) {
      attachPlayer();
    } else {
      const existing = document.querySelector<HTMLScriptElement>('script[src="https://www.youtube.com/iframe_api"]');
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previous?.();
        attachPlayer();
      };
      if (!existing) {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.async = true;
        document.body.appendChild(script);
      }
    }

    const retry = window.setTimeout(attachPlayer, 1200);

    return () => {
      cancelled = true;
      window.clearTimeout(retry);
    };
  }, [origin]);

  function toggleMute() {
    const player = playerRef.current;
    if (!player) return;
    if (muted) {
      player.unMute();
      player.setVolume(80);
      player.playVideo();
      setMuted(false);
    } else {
      player.mute();
      setMuted(true);
    }
  }

  const src = origin
    ? `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${videoId}&modestbranding=1&rel=0&playsinline=1&enablejsapi=1&iv_load_policy=3&disablekb=1&fs=0&cc_load_policy=0&origin=${encodeURIComponent(origin)}`
    : undefined;

  return (
    <div className="relative aspect-video overflow-hidden bg-black">
      {src ? (
        <iframe
          ref={iframeRef}
          src={src}
          title="RYPP story video"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[148%] w-[148%] -translate-x-1/2 -translate-y-1/2 border-0"
        />
      ) : (
        <div className="absolute inset-0 animate-pulse bg-ink" aria-hidden />
      )}
      <button
        type="button"
        onClick={toggleMute}
        aria-label={muted ? "Turn volume on" : "Turn volume off"}
        className="absolute bottom-4 right-4 z-10 inline-flex items-center gap-2 rounded-full bg-black/70 px-3 py-2 text-[12px] font-semibold text-white backdrop-blur-sm transition hover:bg-black"
      >
        {muted ? <VolumeX className="size-4" aria-hidden /> : <Volume2 className="size-4" aria-hidden />}
        {muted ? "Volume off" : "Volume on"}
      </button>
    </div>
  );
}
