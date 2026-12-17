"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { wedding } from "@/lib/wedding";

type Saved = { id: string; name: string; attending: boolean };
const KEY = "shijin-blessy-rsvp";

const swap = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -14 },
  transition: { duration: 0.35 },
};

export default function Rsvp() {
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [attending, setAttending] = useState<boolean | null>(null);
  const [status, setStatus] = useState<"form" | "sending" | "done">("form");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const s: Saved | null = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (!s) return;
      setId(s.id);
      setName(s.name);
      setAttending(s.attending);
      setStatus("done");
    } catch {}
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Please enter your name.");
    if (attending === null) return setError("Please choose whether you can come.");
    setError("");
    setStatus("sending");
    const reply: Saved = { id: id || crypto.randomUUID(), name: name.trim(), attending };
    setId(reply.id); // a retry after a lost connection updates the same reply
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reply),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "Your reply wasn't saved. Please try again in a moment.");
        return setStatus("form");
      }
      try {
        localStorage.setItem(KEY, JSON.stringify(reply));
      } catch {}
      setStatus("done");
    } catch {
      setError("Your reply wasn't sent. Check your connection and try again.");
      setStatus("form");
    }
  }

  function another() {
    setId("");
    setName("");
    setAttending(null);
    setStatus("form");
  }

  return (
    <div className="letter" aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        {status === "done" ? (
          <motion.div key="done" className="letter-done" {...swap}>
            <h2>{attending ? `See you there, ${name.trim()}!` : `Thank you, ${name.trim()}`}</h2>
            <p>
              {attending
                ? `${wedding.groom} and ${wedding.bride} can't wait to celebrate with you.`
                : "You will be missed. Please keep us in your prayers."}
            </p>
            <div className="row">
              <button className="btn btn-line" onClick={() => setStatus("form")}>Change my reply</button>
              <button className="btn btn-line" onClick={another}>Reply for someone else</button>
            </div>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={submit} noValidate {...swap}>
            <h2>Will you come?</h2>
            <label htmlFor="guest-name">Your name</label>
            <input
              id="guest-name" className="field" value={name} maxLength={80} autoComplete="name"
              onChange={(e) => setName(e.target.value)}
            />
            <div className="choices" role="group" aria-label="Will you come?">
              <button type="button" aria-pressed={attending === true} onClick={() => setAttending(true)}>
                Yes, I&apos;ll come
              </button>
              <button type="button" aria-pressed={attending === false} onClick={() => setAttending(false)}>
                Sorry, I can&apos;t
              </button>
            </div>
            {error && <p className="error" role="alert">{error}</p>}
            <button className="btn btn-solid btn-wide" disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : "Send reply"}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
