"use client";

import { Music2, Pause } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { assets } from "@/content/portfolio";

const soundtrackTitle = "F1 soundtrack";

export function MusicToggle({ disabled }: { disabled: boolean }) {
  const audio = useRef<HTMLAudioElement>(null);
  const stopAutoplay = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const connectAudio = useCallback((track: HTMLAudioElement | null) => {
    audio.current = track;
    if (track) setPlaying(!track.paused && !track.ended);
  }, []);

  useEffect(() => {
    if (!disabled) return;
    stopAutoplay.current = true;
    audio.current?.pause();
  }, [disabled]);

  useEffect(() => {
    const track = audio.current;
    if (!track || !track.paused || stopAutoplay.current || document.documentElement.dataset.recruiter === "true") return;

    const interaction = new AbortController();

    function startAfterInteraction(event: MouseEvent) {
      if (!event.isTrusted || !(event.target instanceof Element)) return;
      if (event.target.closest(".music-toggle, .recruiter-toggle")) return;

      interaction.abort();
      if (stopAutoplay.current || document.documentElement.dataset.recruiter === "true") return;
      void track?.play().catch(() => {});
    }

    void track.play().catch((error: unknown) => {
      if (interaction.signal.aborted || stopAutoplay.current) return;
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        document.addEventListener("click", startAfterInteraction, { capture: true, signal: interaction.signal });
      }
    });

    return () => interaction.abort();
  }, []);

  function toggleMusic() {
    const track = audio.current;
    if (!track || disabled) return;
    stopAutoplay.current = true;
    if (!track.paused) {
      track.pause();
      return;
    }

    setFailed(false);
    if (track.error) track.load();
    void track.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setPlaying(false);
      setFailed(true);
    });
  }

  return (
    <>
      <audio id="apex-soundtrack" ref={connectAudio} src={assets.soundtrack} preload="none" loop
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => {
          setPlaying(false);
          setFailed(true);
        }}
      />
      <button className="music-toggle" type="button" disabled={disabled} data-playing={playing}
        aria-label={playing ? "Pause music" : "Play music"}
        title={disabled ? "Music is paused in recruiter mode" : `${playing ? "Pause" : "Play"} ${soundtrackTitle}`}
        onClick={toggleMusic}>
        {playing ? <Pause size={15} aria-hidden="true" /> : <Music2 size={15} aria-hidden="true" />}
        <span>Music</span>
      </button>
      <span className="sr-only" aria-live="polite">{failed ? "Music couldn’t play. Try again." : ""}</span>
    </>
  );
}
