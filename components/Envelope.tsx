"use client";

import { motion, useAnimate, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { wedding } from "@/lib/wedding";

const soft = [0.22, 1, 0.36, 1] as const;

/** Sealed envelope over the whole screen. `onTap` fires at once, `onReveal` as the cover parts, `onDone` when it can unmount. */
export default function Envelope({ onTap, onReveal, onDone }: {
  onTap: () => void; onReveal: () => void; onDone: () => void;
}) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const [opening, setOpening] = useState(false);
  const still = useReducedMotion();

  async function open() {
    if (opening) return;
    setOpening(true);
    onTap();
    if (still) {
      onReveal();
      await animate(scope.current, { opacity: 0 }, { duration: 0.4 });
      return onDone();
    }
    animate(".gate-text", { opacity: 0, y: -16 }, { duration: 0.45 });
    await animate(".seal", { scale: [1, 0.88, 1.3], opacity: [1, 1, 0] }, { duration: 0.5 });
    await animate(".flap", { rotateX: 180 }, { duration: 0.75, ease: "easeInOut" });
    const flap = scope.current.querySelector<HTMLElement>(".flap");
    if (flap) flap.style.zIndex = "0"; // the card now slides out in front of the flap
    await animate(".env-card", { y: "-62%" }, { duration: 0.95, ease: soft });
    onReveal();
    animate(".env", { y: "30vh", scale: 1.15, opacity: 0 }, { duration: 0.8, ease: "easeIn" });
    animate(".gate-left", { x: "-152%" }, { duration: 1.8, delay: 0.25, ease: [0.7, 0, 0.2, 1] });
    await animate(".gate-right", { x: "152%" }, { duration: 1.8, delay: 0.25, ease: [0.7, 0, 0.2, 1] });
    onDone();
  }

  return (
    <div ref={scope} className="gate" data-opening={opening || undefined} role="dialog" aria-modal="true" aria-label="Wedding invitation">
      <div className="gate-half gate-left" />
      <div className="gate-half gate-right" />
      <p className="gate-text">
        {wedding.groom} <i>&amp;</i> {wedding.bride}
      </p>
      <motion.div
        className="env-tilt"
        animate={still || opening ? { rotateX: 0, rotateY: 0, y: 0 } : { rotateX: [5, -4, 5], rotateY: [-9, 9, -9], y: [0, -8, 0] }}
        transition={opening ? { duration: 0.4 } : { duration: 7, repeat: Infinity, ease: "easeInOut" }}
      >
        <button className="env" onClick={open} disabled={opening} aria-label="Open the invitation">
          <span className="env-back" />
          <span className="env-card">
            <span>You are invited to the wedding of</span>
            <span className="env-card-names">{wedding.groom} &amp; {wedding.bride}</span>
          </span>
          <svg className="env-front" viewBox="0 0 440 300" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 0 226 160 0 300Z" fill="#e9dfc7" />
            <path d="M440 0 214 160 440 300Z" fill="#e3d8bd" />
            <path d="M0 300 205 138Q220 127 235 138L440 300Z" fill="#f4ecd9" />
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
      </motion.div>
    </div>
  );
}
