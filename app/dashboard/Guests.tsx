"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import type { Rsvp } from "@/lib/db";
import { wedding } from "@/lib/wedding";

const when = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata",
});

export default function Guests({ rsvps }: { rsvps: Rsvp[] }) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const [filter, setFilter] = useState<"all" | "yes" | "no">("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 30_000);
    return () => clearInterval(t);
  }, [router]);

  const coming = rsvps.filter((r) => r.attending).length;
  const tabs = [
    { key: "all", label: "All replies", count: rsvps.length },
    { key: "yes", label: "Coming", count: coming },
    { key: "no", label: "Not coming", count: rsvps.length - coming },
  ] as const;
  const shown = rsvps.filter(
    (r) =>
      (filter === "all" || r.attending === (filter === "yes")) &&
      r.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <main className="dash">
      <header className="dash-head">
        <div>
          <h1>Guest replies</h1>
          <p>{wedding.groom} &amp; {wedding.bride}, {wedding.date.long}</p>
        </div>
        <div className="dash-actions">
          <Link className="btn btn-line" href="/">View invitation</Link>
          <button className="btn btn-solid" disabled={busy} onClick={() => start(() => router.refresh())}>
            {busy ? "Refreshing…" : "Refresh"}
          </button>
        </div>
      </header>

      <div className="dash-tabs" role="group" aria-label="Filter replies">
        {tabs.map((t) => (
          <button key={t.key} aria-pressed={filter === t.key} onClick={() => setFilter(t.key)}>
            <strong>{t.count}</strong>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      <input
        className="field" type="search" placeholder="Search by name" aria-label="Search by name"
        value={query} onChange={(e) => setQuery(e.target.value)}
      />

      {shown.length ? (
        <ul className="dash-list">
          {shown.map((r) => (
            <li key={r.id}>
              <span className="dash-name">{r.name}</span>
              <span className={r.attending ? "tag tag-yes" : "tag tag-no"}>
                {r.attending ? "Coming" : "Not coming"}
              </span>
              <time dateTime={r.updatedAt} suppressHydrationWarning>{when.format(new Date(r.updatedAt))}</time>
            </li>
          ))}
        </ul>
      ) : (
        <p className="dash-empty">
          {rsvps.length ? "No replies match." : "No replies yet. They appear here as guests respond."}
        </p>
      )}
    </main>
  );
}
