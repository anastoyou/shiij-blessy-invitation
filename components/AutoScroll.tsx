"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

const SPEED = 60; // px a second
const FIRST_WAIT = 5000; // ms, so the names finish writing themselves first
const WAIT = 4000; // ms without a touch before it carries on

/**
 * Reads the invitation to the guest: scrolls slowly to the end, once. Any touch, wheel or key pauses it.
 * The stop button, or using the reply form, ends it for good. Mount it when the envelope opens.
 */
export default function AutoScroll() {
  const still = useReducedMotion();
  const [moving, setMoving] = useState(false);
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    if (still || ended) return;
    let quietUntil = performance.now() + FIRST_WAIT;
    let y: number | null = null; // where we last put the page; null while paused
    let last = 0;
    let frame = 0;

    const pause = () => {
      quietUntil = performance.now() + WAIT;
      y = null;
      setMoving(false);
    };
    const onInput = (e: Event) => {
      pause();
      const replying = e.target instanceof Element && e.target.closest(".rsvp");
      if (replying && e.type !== "wheel" && e.type !== "touchmove") setEnded(true);
    };
    const step = (now: number) => {
      frame = requestAnimationFrame(step);
      const seconds = Math.min(now - last, 50) / 1000; // no jump after a slow frame or a hidden tab
      last = now;
      if (now < quietUntil) return;
      if (y === null) {
        y = scrollY;
        setMoving(true);
      } else if (Math.abs(scrollY - y) > 3) {
        return pause(); // something else moved the page, such as the scrollbar
      }
      const end = document.documentElement.scrollHeight - innerHeight;
      y = Math.min(y + SPEED * seconds, end);
      scrollTo(0, y);
      if (y >= end - 1) {
        setMoving(false);
        setEnded(true);
      }
    };

    // a tap on the form scrolls with a finger too, so only "click" and "focusin" count as using it
    const events = ["touchstart", "touchmove", "wheel", "keydown", "click", "focusin"];
    events.forEach((name) => addEventListener(name, onInput, { passive: true }));
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      events.forEach((name) => removeEventListener(name, onInput));
    };
  }, [still, ended]);

  if (!moving || ended) return null;
  return (
    <button className="autoscroll" onClick={() => setEnded(true)}>Stop scrolling</button>
  );
}
