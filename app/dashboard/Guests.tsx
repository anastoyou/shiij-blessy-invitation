"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import type { Rsvp, Visits } from "@/lib/db";
import { wedding } from "@/lib/wedding";

const when = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata",
});

export default function Guests({ rsvps, visits }: { rsvps: Rsvp[]; visits: Visits | null }) {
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
          <Link className="link" href="/">View invitation</Link>
          <button className="btn" disabled={busy} onClick={() => start(() => router.refresh())}>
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

      <section className="dash-visits">
        <h2>Invitation visits</h2>
        {!visits ? (
          <p className="dash-empty">Visits couldn&apos;t be loaded. Refresh to try again.</p>
        ) : !visits.people ? (
          <p className="dash-empty">No visits yet. They appear here as guests open the invitation.</p>
        ) : (
          <>
            <p>
              <strong>{visits.people}</strong> {visits.people === 1 ? "visitor" : "visitors"},{" "}
              <strong>{visits.visits}</strong> {visits.visits === 1 ? "visit" : "visits"} in total
            </p>
            <ul className="dash-list">
              {visits.places.map((p) => (
                <li key={p.name}>
                  <span className="dash-name">{p.name}</span>
                  <span className="dash-people">{p.people} {p.people === 1 ? "visitor" : "visitors"}</span>
                </li>
              ))}
            </ul>
            <p className="dash-note">
              Places are approximate. They come from the guest&apos;s internet connection, so mobile data can show a nearby city.
            </p>
          </>
        )}
      </section>
    </main>
  );
}
