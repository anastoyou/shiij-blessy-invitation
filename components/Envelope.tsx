"use client";

import { useAnimate, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { wedding } from "@/lib/wedding";

const soft = [0.22, 1, 0.36, 1] as const;

/** Full-screen sealed envelope. `onReveal` fires as the clouds part, `onDone` when it can unmount. */
export default function Envelope({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const [opening, setOpening] = useState(false);
  const still = useReducedMotion();

  async function open() {
    if (opening) return;
    setOpening(true);
    if (still) {
      onReveal();
      await animate(scope.current, { opacity: 0 }, { duration: 0.4 });
      return onDone();
    }
    animate(".gate-text", { opacity: 0, y: -14 }, { duration: 0.4 });
    await animate(".seal", { scale: [1, 0.88, 1.25], opacity: [1, 1, 0] }, { duration: 0.55 });
    await animate(".flap", { rotateX: 180 }, { duration: 0.75, ease: "easeInOut" });
    const flap = scope.current.querySelector<HTMLElement>(".flap");
    if (flap) flap.style.zIndex = "0"; // the card now slides out in front of the flap
    await animate(".env-card", { y: "-50%" }, { duration: 0.95, ease: soft });
    onReveal();
    animate(".env", { y: "22vh", scale: 1.12, opacity: 0 }, { duration: 1.1, ease: "easeIn" });
    animate(".gate-left", { x: "-75%" }, { duration: 1.7, ease: soft });
    animate(".gate-right", { x: "75%" }, { duration: 1.7, ease: soft });
    await animate(scope.current, { opacity: 0 }, { duration: 1.2, delay: 0.35, ease: "easeInOut" });
    onDone();
  }

  return (
    <div ref={scope} className="gate" role="dialog" aria-modal="true" aria-label="Wedding invitation">
      <div className="gate-cloud gate-left" />
      <div className="gate-cloud gate-right" />
      <p className="gate-text">
        {wedding.groom} <i>&amp;</i> {wedding.bride}
      </p>
      <button className="env" onClick={open} disabled={opening} aria-label="Open the invitation">
        <span className="env-back" />
        <span className="env-card">
          <span className="env-card-lead">You are invited to the wedding of</span>
          <span className="env-card-names">{wedding.groom} &amp; {wedding.bride}</span>
        </span>
        <svg className="env-front" viewBox="0 0 440 300" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0 226 160 0 300Z" fill="#f4f6f6" />
          <path d="M440 0 214 160 440 300Z" fill="#eef1f2" />
          <path d="M0 300 205 138Q220 127 235 138L440 300Z" fill="#fdfdfc" stroke="#dfe5e6" />
        </svg>
        <span className="flap">
          <span className="flap-face flap-out" />
          <span className="flap-face flap-in" />
        </span>
        <span className="seal">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <path d="M32 49S14 38.500 14 26.300C14 20 18.600 16 23.500 16c3.800 0 6.900 2.200 8.500 5.500C33.600 18.200 36.700 16 40.500 16 45.400 16 50 20 50 26.300 50 38.500 32 49 32 49z" />
          </svg>
        </span>
        {!opening && <span className="env-hint">Tap to open</span>}
      </button>
    </div>
  );
}
