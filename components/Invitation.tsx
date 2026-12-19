"use client";

import { motion, MotionConfig, useInView } from "framer-motion";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { wedding as w } from "@/lib/wedding";
import AutoScroll from "./AutoScroll";
import Countdown from "./Countdown";
import Envelope from "./Envelope";
import Music from "./Music";
import Petals from "./Petals";
import Portrait from "./Portrait";
import Rsvp from "./Rsvp";

const Opened = createContext(false);

const VISITOR = "shijin-blessy-visitor";

/** Counts this visit once per browser session. It must never get in the guest's way, so failures stay silent. */
async function countVisit() {
  if (process.env.NODE_ENV !== "production") return; // don't count ourselves while developing
  try {
    if (sessionStorage.getItem(VISITOR)) return;
    const id = localStorage.getItem(VISITOR) ?? crypto.randomUUID();
    localStorage.setItem(VISITOR, id);
    const res = await fetch("/api/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
      keepalive: true,
    });
    if (res.ok) sessionStorage.setItem(VISITOR, "counted");
  } catch {}
}

const from = {
  below: { opacity: 0, y: 44, rotateX: -32 },
  left: { opacity: 0, x: -50, rotateY: 40 },
  right: { opacity: 0, x: 50, rotateY: -40 },
  spin: { opacity: 0, rotateY: -180, scale: 0.6 },
};

/** Swings its content up into place, in 3D, the first time it is seen after the envelope opens. */
function Rise({ children, delay = 0, kind = "below", className }: {
  children: React.ReactNode; delay?: number; kind?: keyof typeof from; className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -2% 0px" });
  const show = useContext(Opened) && seen;
  return (
    // the outer box is what we watch: it never moves, so the animation can't hide it from view
    <div ref={ref} className={className} style={{ perspective: 900 }}>
      <motion.div
        initial={from[kind]}
        animate={show ? { opacity: 1, x: 0, y: 0, rotateX: 0, rotateY: 0, scale: 1 } : from[kind]}
        transition={{ duration: kind === "spin" ? 1.4 : 1, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export default function Invitation() {
  const [opened, setOpened] = useState(false);
  const [gate, setGate] = useState(true);
  const audio = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    history.scrollRestoration = "manual";
    scrollTo(0, 0);
    countVisit();
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = opened ? "" : "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [opened]);

  return (
    <MotionConfig reducedMotion="user">
      <Opened value={opened}>
        {gate && (
          <Envelope
            onTap={() => audio.current?.play().catch(() => {})}
            onReveal={() => setOpened(true)}
            onDone={() => setGate(false)}
          />
        )}
        <Music audio={audio} visible={opened} />
        {opened && <Petals />}
        {opened && <AutoScroll />}

        <main className="card" inert={!opened}>
          <Portrait open={opened} />

          <div className="pages">
            <section className="sheet edge invite">
              <Rise delay={0.3}>
                <p className="invite-lead">
                  With grateful hearts, our families invite you to share our joy as we begin our life together.
                </p>
              </Rise>
              <Rise kind="left" delay={0.2} className="person">
                <h2>{w.groomFull}</h2>
                <p>son of {w.groomParents.father} and {w.groomParents.mother}</p>
                <address>{w.groomAddress.map((line) => <span key={line}>{line}</span>)}</address>
              </Rise>
              <Rise delay={0.4}><p className="and">and</p></Rise>
              <Rise kind="right" delay={0.2} className="person">
                <h2>{w.brideFull}</h2>
                <p>daughter of {w.brideParents.father} and {w.brideParents.mother}</p>
                <address>{w.brideAddress.map((line) => <span key={line}>{line}</span>)}</address>
              </Rise>
            </section>

            <section className="sheet when">
              <h2 className="when-date" aria-label={`${w.date.weekday}, ${w.date.long}`}>
                <Rise kind="left" delay={0.35}><span>{w.date.weekday}</span></Rise>
                <Rise kind="spin"><strong>{w.date.day}</strong></Rise>
                <Rise kind="right" delay={0.35}><span>{w.date.monthName}</span></Rise>
              </h2>
              <Rise delay={0.3}><p className="when-year">{w.date.year}, {w.time}</p></Rise>
              <Rise delay={0.1}><Countdown /></Rise>
              <Rise>
                <a className="link" href={w.calendarUrl} target="_blank" rel="noopener noreferrer">
                  Add to your calendar
                </a>
              </Rise>
            </section>

            {/* On phones this gap is a window onto the second photo behind the page */}
            <div id="turn" className="window" aria-hidden="true" />

            <section className="sheet edge venue">
              <Rise>
                <p>Join us at</p>
                <h2>{w.venueName}</h2>
                <p>{w.venuePlace}</p>
              </Rise>
              <Rise delay={0.15}>
                <a className="btn" href={w.mapUrl} target="_blank" rel="noopener noreferrer">Get directions</a>
                <p className="row">
                  <a className="link" href={w.telUrl}>Call {w.phone}</a>
                  <a className="link" href={w.whatsappUrl} target="_blank" rel="noopener noreferrer">WhatsApp us</a>
                </p>
              </Rise>
            </section>

            <section className="sheet reply">
              <Rise><Rsvp /></Rise>
              <Rise>
                <footer className="verse">
                  <blockquote>What God has joined together, let no one separate.</blockquote>
                  <cite>Mark 10:9</cite>
                </footer>
              </Rise>
              <Rise>
                <aside className="maker" aria-label="Website maker">
                  <p>Want an invitation website like this?</p>
                  <a className="btn" href={w.makerUrl} target="_blank" rel="noopener noreferrer">Contact for work</a>
                </aside>
              </Rise>
            </section>
          </div>
        </main>
      </Opened>
    </MotionConfig>
  );
}
