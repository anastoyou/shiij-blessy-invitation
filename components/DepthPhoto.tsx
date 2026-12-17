"use client";

import Image from "next/image";
import {
  motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform,
} from "framer-motion";
import { useEffect, useRef } from "react";

type Props = {
  scene: string;
  couple: string;
  alt: string;
  className: string;
  sizes: string;
  priority?: boolean;
};

/**
 * Two layers cut from one photo: the garden sits behind, the couple in front.
 * They move at different depths with the mouse, the phone's tilt, and the scroll.
 */
export default function DepthPhoto({ scene, couple, alt, className, sizes, priority }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const lastInput = useRef(-Infinity);
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const x = useSpring(tx, { stiffness: 60, damping: 18 });
  const y = useSpring(ty, { stiffness: 60, damping: 18 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });

  useEffect(() => {
    if (still) return;
    const clamp = (n: number) => Math.max(-1, Math.min(1, n));
    const set = (nx: number, ny: number) => {
      lastInput.current = performance.now();
      tx.set(clamp(nx));
      ty.set(clamp(ny));
    };
    const onMove = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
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
    tx.set(Math.sin(t / 1700) * 0.65);
    ty.set(Math.cos(t / 2300) * 0.35);
  });

  const rotateY = useTransform(x, [-1, 1], [-7, 7]);
  const rotateX = useTransform(y, [-1, 1], [4, -4]);
  const sceneX = useTransform(x, [-1, 1], ["3.4%", "-3.4%"]);
  const sceneY = useTransform(
    () => `${y.get() * -1.2 + (still ? 0 : (scrollYProgress.get() - 0.5) * 4)}%`,
  );
  const coupleX = useTransform(x, [-1, 1], ["-2.4%", "2.4%"]);
  const coupleY = useTransform(y, [-1, 1], ["-0.6%", "1%"]);

  return (
    <div ref={ref} className={`depth ${className}`}>
      <motion.div className="depth-stage" style={{ rotateX, rotateY }}>
        <div className="depth-window">
          <motion.div className="depth-layer depth-scene" style={{ x: sceneX, y: sceneY }}>
            <Image src={scene} alt="" fill sizes={sizes} priority={priority} />
          </motion.div>
        </div>
        <div className="depth-front">
          <motion.div className="depth-layer depth-couple" style={{ x: coupleX, y: coupleY }}>
            <Image src={couple} alt={alt} fill sizes={sizes} priority={priority} />
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
