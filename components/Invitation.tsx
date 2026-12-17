"use client";

import { motion, MotionConfig, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { wedding as w } from "@/lib/wedding";
import Countdown from "./Countdown";
import DepthPhoto from "./DepthPhoto";
import Envelope from "./Envelope";
import Rsvp from "./Rsvp";

const ease = [0.22, 1, 0.36, 1] as const;

function Rise({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

function Petals({ count }: { count: number }) {
  return (
    <div className="petals" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37 + 8) % 100}%`,
            animationDuration: `${13 + ((i * 5) % 9)}s`,
            animationDelay: `${-i * 2.7}s`,
          }}
        />
      ))}
    </div>
  );
}

function Month() {
  const { daysInMonth, firstWeekday, day, monthName, year } = w.date;
  return (
    <div className="month" role="img" aria-label={`${w.date.weekday}, ${w.date.long}`}>
      <p>{monthName} {year}</p>
      <div className="month-grid">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <b key={i}>{d}</b>)}
        {Array.from({ length: daysInMonth }, (_, i) => (
          <span
            key={i}
            className={i + 1 === day ? "the-day" : undefined}
            style={i === 0 ? { gridColumnStart: firstWeekday + 1 } : undefined}
          >
            {i + 1 === day && (
              <motion.svg
                viewBox="0 0 64 60" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 180, damping: 11, delay: 0.5 }}
              >
                <path d="M32 58S2 40 2 20C2 9 10 2 18.500 2 24.500 2 29.500 5.500 32 10.500 34.500 5.500 39.500 2 45.500 2 54 2 62 9 62 20 62 40 32 58 32 58z" />
              </motion.svg>
            )}
            <em>{i + 1}</em>
          </span>
        ))}
      </div>
    </div>
  );
}

const Icon = ({ d }: { d: string }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
);
const PIN = "M12 2a7 7 0 0 0-7 7c0 5.250 7 13 7 13s7-7.750 7-13a7 7 0 0 0-7-7zm0 9.500a2.500 2.500 0 1 1 0-5 2.500 2.500 0 0 1 0 5z";
const PHONE = "M6.620 10.790a15.150 15.150 0 0 0 6.590 6.590l2.200-2.200a1 1 0 0 1 1.020-.24 11.360 11.360 0 0 0 3.570.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1c0 1.250.2 2.450.57 3.570a1 1 0 0 1-.25 1.020z";
const WHATSAPP = "M17.472 14.382c-.297-.149-1.758-.867-2.030-.967-.273-.099-.471-.148-.670.150-.197.297-.767.966-.940 1.164-.173.199-.347.223-.644.075-.297-.150-1.255-.463-2.390-1.475-.883-.788-1.480-1.761-1.653-2.059-.173-.297-.018-.458.130-.606.134-.133.298-.347.446-.520.149-.174.198-.298.298-.497.099-.198.050-.371-.025-.520-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.500-.669-.510-.173-.008-.371-.010-.570-.010-.198 0-.520.074-.792.372-.272.297-1.040 1.016-1.040 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.200 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.360.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.570-.347m-5.421 7.403h-.004a9.870 9.870 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.860 9.860 0 0 1-1.510-5.260c.001-5.450 4.436-9.884 9.888-9.884 2.640 0 5.122 1.030 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.450-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.050 0C5.495 0 .160 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 0 0-3.480-8.413z";

export default function Invitation() {
  const [revealed, setRevealed] = useState(false);
  const [gate, setGate] = useState(true);
  const hero = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: hero, offset: ["start start", "end start"] });
  const cloudsUp = useTransform(scrollYProgress, [0, 1], ["0%", "-22%"]);
  const textUp = useTransform(scrollYProgress, [0, 1], ["0%", "45%"]);

  useEffect(() => {
    history.scrollRestoration = "manual";
    scrollTo(0, 0);
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = revealed ? "" : "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [revealed]);

  const enter = (delay: number, y = 40) => ({
    initial: { opacity: 0, y },
    animate: revealed ? { opacity: 1, y: 0 } : { opacity: 0, y },
    transition: { duration: 1.3, delay, ease },
  });

  return (
    <MotionConfig reducedMotion="user">
      {gate && <Envelope onReveal={() => setRevealed(true)} onDone={() => setGate(false)} />}

      <main className="sky" inert={!revealed}>
        <section className="hero" ref={hero}>
          <div className="drift drift-a" />
          <div className="drift drift-b" />
          <motion.div className="hero-text" style={{ y: textUp }}>
            <motion.p className="hero-lead" {...enter(0.3, 20)}>We&apos;re getting married</motion.p>
            <h1>
              <motion.span {...enter(0.4)}>{w.groom}</motion.span>{" "}
              <motion.i {...enter(0.6, 10)}>&amp;</motion.i>{" "}
              <motion.span {...enter(0.55)}>{w.bride}</motion.span>
            </h1>
            <motion.p className="hero-date" {...enter(0.8, 20)}>{w.date.weekday}, {w.date.long}</motion.p>
          </motion.div>
          <motion.div className="hero-photo" {...enter(0.2, 110)}>
            <DepthPhoto
              priority className="depth-arch" sizes="(min-width: 860px) 50vw, 100vw"
              scene="/images/garden-scene.webp" couple="/images/garden-couple.webp"
              alt={`${w.bride} and ${w.groom} smiling together in a garden`}
            />
          </motion.div>
          <motion.div className="hero-clouds" style={{ y: cloudsUp }} />
          <p className="hero-date hero-date-low">{w.date.weekday}<br />{w.date.long}</p>
          <Petals count={9} />
        </section>

        <section className="families">
          <Rise>
            <p className="invite">
              With grateful hearts, our families invite you to share our joy as we begin our life together.
            </p>
          </Rise>
          <div className="pair">
            <Rise>
              <h2>{w.groomFull}</h2>
              <p>Son of<br />{w.groomParents.father} &amp; {w.groomParents.mother}</p>
            </Rise>
            <Rise delay={0.12} className="pair-amp"><i aria-hidden="true">&amp;</i></Rise>
            <Rise delay={0.2}>
              <h2>{w.brideFull}</h2>
              <p>Daughter of<br />{w.brideParents.father} &amp; {w.brideParents.mother}</p>
            </Rise>
          </div>
        </section>

        <section className="date">
          <Rise className="date-photo">
            <DepthPhoto
              className="depth-tall" sizes="(min-width: 860px) 460px, 100vw"
              scene="/images/courtyard-scene.webp" couple="/images/courtyard-couple.webp"
              alt={`${w.bride} looking up at ${w.groom}, who smiles back`}
            />
          </Rise>
          <div className="date-text">
            <Rise>
              <h2>Save the date</h2>
              <p className="date-when">{w.date.weekday}, {w.date.long}{w.time && `, ${w.time}`}</p>
            </Rise>
            <Rise delay={0.1} className="month-wrap"><Month /></Rise>
            <Rise delay={0.15}><Countdown /></Rise>
            <Rise delay={0.2}>
              <a className="btn btn-line" href={w.calendarUrl} target="_blank" rel="noopener noreferrer">
                Add to calendar
              </a>
            </Rise>
          </div>
        </section>

        <section className="venue">
          <Rise>
            <p className="venue-lead">Join us at</p>
            <h2>{w.venueName}</h2>
            <p className="venue-place">{w.venuePlace}</p>
          </Rise>
          <Rise delay={0.12} className="row">
            <a className="btn btn-solid" href={w.mapUrl} target="_blank" rel="noopener noreferrer">
              <Icon d={PIN} /> Get directions
            </a>
            <a className="btn btn-line" href={w.telUrl}><Icon d={PHONE} /> Call us</a>
            <a className="btn btn-line" href={w.whatsappUrl} target="_blank" rel="noopener noreferrer">
              <Icon d={WHATSAPP} /> WhatsApp
            </a>
          </Rise>
        </section>

        <section className="rsvp"><Rise><Rsvp /></Rise></section>

        <footer className="closing">
          <Rise>
            <blockquote>What God has joined together, let no one separate.</blockquote>
            <cite>Mark 10:9</cite>
            <p className="closing-names">{w.groom} <i>&amp;</i> {w.bride}</p>
          </Rise>
          <Petals count={5} />
        </footer>
      </main>
    </MotionConfig>
  );
}
