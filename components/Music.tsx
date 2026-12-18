"use client";

import { useEffect, useState } from "react";

/** The song, and its on/off button. Browsers only allow sound after a tap, so opening the envelope starts it. */
export default function Music({ audio, visible }: { audio: React.RefObject<HTMLAudioElement | null>; visible: boolean }) {
  const [playing, setPlaying] = useState(false);

  // Quiet when the guest switches to another app or tab, and back when they return
  useEffect(() => {
    let resume = false;
    const onVisibility = () => {
      const a = audio.current;
      if (!a) return;
      if (document.hidden) {
        resume = !a.paused;
        a.pause();
      } else if (resume) a.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [audio]);

  function toggle() {
    const a = audio.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => {});
    else a.pause();
  }

  return (
    <>
      <audio ref={audio} src="/music.mp3" loop preload="auto" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      {visible && (
        <button className="music" aria-label="Music" aria-pressed={playing} onClick={toggle}>
          <i /><i /><i /><i />
        </button>
      )}
    </>
  );
}
