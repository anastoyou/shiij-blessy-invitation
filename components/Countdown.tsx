"use client";

import { useEffect, useState } from "react";
import { wedding } from "@/lib/wedding";

const target = new Date(wedding.date.startsAt).getTime();
const dayEnds = new Date(wedding.date.endsAt).getTime();

export default function Countdown() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  if (now !== null && now >= target)
    return (
      <p className="count-done">
        {now <= dayEnds ? "Today is the day!" : "Thank you for celebrating with us."}
      </p>
    );

  const s = now === null ? null : Math.floor((target - now) / 1000);
  const parts = [
    ["days", 86400, Infinity],
    ["hours", 3600, 24],
    ["minutes", 60, 60],
    ["seconds", 1, 60],
  ] as const;
  return (
    <dl className="count">
      {parts.map(([label, size, wrap]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{s === null ? "–" : String(Math.floor(s / size) % wrap).padStart(2, "0")}</dd>
        </div>
      ))}
    </dl>
  );
}
