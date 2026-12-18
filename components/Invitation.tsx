import { wedding as w } from "@/lib/wedding";
import Countdown from "./Countdown";
import Portrait from "./Portrait";
import Rsvp from "./Rsvp";

export default function Invitation() {
  return (
    <main className="card">
      <Portrait />

      <div className="pages">
        <section className="sheet edge invite">
          <p className="invite-lead">
            With grateful hearts, our families invite you to share our joy as we begin our life together.
          </p>
          <div className="person">
            <h2>{w.groomFull}</h2>
            <p>son of {w.groomParents.father} and {w.groomParents.mother}</p>
          </div>
          <p className="and">and</p>
          <div className="person">
            <h2>{w.brideFull}</h2>
            <p>daughter of {w.brideParents.father} and {w.brideParents.mother}</p>
          </div>
        </section>

        <section className="sheet when">
          <h2 className="when-date" aria-label={`${w.date.weekday}, ${w.date.long}`}>
            <span>{w.date.weekday}</span>
            <strong>{w.date.day}</strong>
            <span>{w.date.monthName}</span>
          </h2>
          <p className="when-year">{w.date.year}{w.time && `, ${w.time}`}</p>
          <Countdown />
          <a className="link" href={w.calendarUrl} target="_blank" rel="noopener noreferrer">
            Add to your calendar
          </a>
        </section>

        {/* On phones this gap is a window onto the second photo behind the page */}
        <div id="turn" className="window" aria-hidden="true" />

        <section className="sheet edge venue">
          <p>Join us at</p>
          <h2>{w.venueName}</h2>
          <p>{w.venuePlace}</p>
          <a className="btn" href={w.mapUrl} target="_blank" rel="noopener noreferrer">Get directions</a>
          <p className="row">
            <a className="link" href={w.telUrl}>Call {w.phone}</a>
            <a className="link" href={w.whatsappUrl} target="_blank" rel="noopener noreferrer">WhatsApp us</a>
          </p>
        </section>

        <section className="sheet edge green">
          <Rsvp />
          <footer className="verse">
            <blockquote>What God has joined together, let no one separate.</blockquote>
            <cite>Mark 10:9</cite>
          </footer>
        </section>
      </div>
    </main>
  );
}
