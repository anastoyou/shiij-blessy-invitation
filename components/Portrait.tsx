"use client";

import Image from "next/image";
import {
  motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { wedding as w } from "@/lib/wedding";

/**
 * The couple's photo, in 3D. Each photo is two layers: the place behind, the couple in
 * front. They move at different depths with the mouse, the phone's tilt and the scroll.
 *
 * It stays put while the pages scroll: full screen behind them on phones, the left half
 * of the screen on desktop. It changes to the second photo when the reader reaches #turn.
 */
export default function Portrait({ open }: { open: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const [second, setSecond] = useState(false);
  const still = useReducedMotion();
  const lastInput = useRef(-Infinity);
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const x = useSpring(tx, { stiffness: 60, damping: 18 });
  const y = useSpring(ty, { stiffness: 60, damping: 18 });
  const { scrollY } = useScroll();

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

  useEffect(() => {
    if (still) return;
    const clamp = (n: number) => Math.max(-1, Math.min(1, n));
    const set = (nx: number, ny: number) => {
      lastInput.current = performance.now();
      tx.set(clamp(nx));
      ty.set(clamp(ny));
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !ref.current) return; // a scrolling finger is not a tilt
      const r = ref.current.getBoundingClientRect();
      set(
        (e.clientX - r.left - r.width / 2) / (innerWidth / 2),
        (e.clientY - r.top - r.height / 2) / (innerHeight / 2),
      );
    };
    let rest: { g: number; b: number } | null = null;
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      rest ??= { g: e.gamma, b: e.beta };
      // drift the resting pose so any way of holding the phone becomes "centre"
      rest.g += (e.gamma - rest.g) * 0.01;
      rest.b += (e.beta - rest.b) * 0.01;
      set((e.gamma - rest.g) / 18, (e.beta - rest.b) / 18);
    };
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("deviceorientation", onTilt);
    return () => {
      removeEventListener("pointermove", onMove);
      removeEventListener("deviceorientation", onTilt);
    };
  }, [still, tx, ty]);

  // Gentle sway when there is no mouse or tilt to follow
  useAnimationFrame((t) => {
    if (still || performance.now() - lastInput.current < 2500) return;
    tx.set(Math.sin(t / 1500) * 0.8);
    ty.set(Math.cos(t / 2100) * 0.5);
  });

  const rotateY = useTransform(x, [-1, 1], [-5, 5]);
  const rotateX = useTransform(y, [-1, 1], [3, -3]);
  const scene = {
    x: useTransform(x, [-1, 1], ["2.4%", "-2.4%"]),
    y: useTransform(y, [-1, 1], ["1%", "-1%"]),
    scale: 1.07,
  };
  const couple = {
    x: useTransform(x, [-1, 1], ["-1.8%", "1.8%"]),
    y: useTransform(y, [-1, 1], ["-0.4%", "0.8%"]),
    scale: useTransform(scrollY, [0, 900], still ? [1.02, 1.02] : [1.02, 1.1]), // they come closer as you scroll
  };
  const textX = useTransform(x, [-1, 1], [-14, 14]);

  const photo = (name: string, alt: string, sizes: string, first: boolean) => (
    <div className={first ? "portrait-first" : "portrait-second"}>
      <motion.div className="layer layer-scene" style={scene}>
        <Image src={`/images/${name}-scene.webp`} alt="" fill sizes={sizes} preload={first} />
      </motion.div>
      <motion.div className="layer layer-couple" style={couple}>
        <Image
          src={`/images/${name}-couple.webp`} alt={alt} fill sizes={sizes}
          preload={first} fetchPriority={first ? "high" : undefined}
        />
      </motion.div>
    </div>
  );

  return (
    <header ref={ref} className="portrait" data-open={open || undefined} data-second={second || undefined}>
      <motion.div
        className="stage" style={{ rotateX, rotateY }}
        initial={{ scale: 1.16 }} animate={{ scale: open ? 1 : 1.16 }}
        transition={{ duration: 2.6, ease: [0.2, 0.7, 0.2, 1] }}
      >
        {photo("courtyard", `${w.bride} looking up at ${w.groom}, who smiles back, in a Kerala courtyard`, "(min-width: 900px) 60vw, 135vw", true)}
        {photo("garden", `${w.bride} and ${w.groom} standing together in a garden`, "(min-width: 900px) 65vw, 175vw", false)}
      </motion.div>
      <motion.div className="portrait-text" style={{ x: textX }}>
        <h1>
          <span>{w.groom}</span> <span><i>&amp;</i> {w.bride}</span>
        </h1>
        <p>{w.date.weekday}, {w.date.long}</p>
      </motion.div>
    </header>
  );
}
