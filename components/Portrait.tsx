"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { wedding as w } from "@/lib/wedding";

/**
 * The couple's photo. It stays put while the pages scroll: full screen behind them
 * on phones, the left half of the screen on desktop. It changes to the second photo
 * when the reader reaches #turn.
 */
export default function Portrait() {
  const [second, setSecond] = useState(false);

  useEffect(() => {
    const turn = document.getElementById("turn");
    if (!turn) return;
    const wide = matchMedia("(min-width: 900px)");
    let io: IntersectionObserver;
    const watch = () => {
      io?.disconnect();
      io = new IntersectionObserver(
        ([e]) => setSecond(e.isIntersecting || e.boundingClientRect.top < 0),
        // phones: swap while the page still covers the photo. desktop: cross-fade in view.
        { rootMargin: wide.matches ? "0px 0px -45% 0px" : "0px 0px 15% 0px" },
      );
      io.observe(turn);
    };
    watch();
    wide.addEventListener("change", watch);
    return () => {
      io.disconnect();
      wide.removeEventListener("change", watch);
    };
  }, []);

  return (
    <header className="portrait" data-second={second || undefined}>
      <div className="portrait-first">
        <Image
          src="/images/courtyard.webp" fill preload fetchPriority="high"
          sizes="(min-width: 900px) 56vw, 125vw"
          alt={`${w.bride} looking up at ${w.groom}, who smiles back, in a Kerala courtyard`}
        />
      </div>
      <div className="portrait-second">
        <Image
          src="/images/garden.webp" fill
          sizes="(min-width: 900px) 60vw, 165vw"
          alt={`${w.bride} and ${w.groom} standing together in a garden`}
        />
      </div>
      <div className="portrait-text">
        <h1>
          <span>{w.groom}</span> <span><i>&amp;</i> {w.bride}</span>
        </h1>
        <p>{w.date.weekday}, {w.date.long}</p>
      </div>
    </header>
  );
}
