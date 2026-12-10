"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

const RATES = [1, 1.5, 2] as const;
const clock = (s: number) => (Number.isFinite(s) && s >= 0 ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");
/** Só um áudio toca por vez, como no WhatsApp. */
const PLAY_EVENT = "extend:audio-play";

/**
 * Áudio da conversa no jeito do WhatsApp: tocar/pausar, barra para avançar, tempo e velocidade (1×, 1,5×, 2×).
 * Áudio gravado no navegador às vezes chega sem duração: aí mostra só o tempo tocado.
 */
export function AudioPlayer({ src, fromMe }: { src: string; fromMe: boolean }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState<(typeof RATES)[number]>(1);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const stop = (e: Event) => {
      if ((e as CustomEvent<HTMLAudioElement>).detail !== audio.current) audio.current?.pause();
    };
    window.addEventListener(PLAY_EVENT, stop);
    return () => window.removeEventListener(PLAY_EVENT, stop);
  }, []);

  const toggle = async () => {
    const a = audio.current;
    if (!a) return;
    if (!a.paused) return a.pause();
    window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: a }));
    try {
      await a.play();
    } catch {
      setFailed(true);
    }
  };

  const known = Number.isFinite(duration) && duration > 0;
  const nextRate = RATES[(RATES.indexOf(rate) + 1) % RATES.length];

  if (failed) {
    return (
      <a href={src} download className="mb-1 block text-xs underline underline-offset-2">
        Não deu para tocar aqui. Baixar o áudio
      </a>
    );
  }
  return (
    <div className="mb-1 flex w-64 max-w-full items-center gap-2">
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); setTime(0); }}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        onError={() => setFailed(true)}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pausar o áudio" : "Tocar o áudio"}
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
          fromMe ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-muted text-foreground hover:bg-muted/70",
        )}
      >
        {playing ? <Pause className="size-4 fill-current" aria-hidden="true" /> : <Play className="ml-0.5 size-4 fill-current" aria-hidden="true" />}
      </button>
      <div className="grid min-w-0 flex-1 gap-0.5">
        <input
          type="range"
          min={0}
          max={known ? duration : Math.max(time, 1)}
          step={0.1}
          value={time}
          disabled={!known}
          onChange={(e) => {
            const v = Number(e.target.value);
            if (audio.current) audio.current.currentTime = v;
            setTime(v);
          }}
          aria-label="Posição do áudio"
          aria-valuetext={`${clock(time)} de ${known ? clock(duration) : "?"}`}
          className="h-1.5 w-full cursor-pointer accent-primary disabled:cursor-default"
        />
        <span className="text-[11px] text-muted-foreground tabular-nums">{playing || time > 0 ? clock(time) : known ? clock(duration) : "Áudio"}</span>
      </div>
      <button
        type="button"
        onClick={() => {
          setRate(nextRate);
          if (audio.current) audio.current.playbackRate = nextRate;
        }}
        aria-label={`Velocidade ${String(rate).replace(".", ",")}×. Mudar para ${String(nextRate).replace(".", ",")}×`}
        className="shrink-0 rounded-full bg-foreground/10 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums hover:bg-foreground/15 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {String(rate).replace(".", ",")}×
      </button>
    </div>
  );
}
