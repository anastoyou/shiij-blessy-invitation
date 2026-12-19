import data from "@/data.json";

const first = (name: string) => name.split(" ")[0];
const digits = data.contact_number.replace(/\D/g, "");
const [year, month, day] = data.wedding_date.split("-").map(Number);
const utc = new Date(Date.UTC(year, month - 1, day));
const fmt = (o: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "UTC" }).format(utc);
/** "9:30 AM" to "09:30", for the countdown */
const clock = (time: string) => {
  const m = /^(\d{1,2}):(\d{2}) ([AP])M$/.exec(time);
  if (!m) throw new Error(`wedding_time in data.json should look like "9:30 AM", not "${time}"`);
  return `${String((Number(m[1]) % 12) + (m[3] === "P" ? 12 : 0)).padStart(2, "0")}:${m[2]}`;
};
const compact = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, "");

const groom = first(data.groom_name);
const bride = first(data.bride_name);
const [venueName, ...venuePlace] = data.venue.split(", ");

export const wedding = {
  groom,
  bride,
  groomFull: data.groom_name,
  brideFull: data.bride_name,
  groomParents: data.groom_parents,
  brideParents: data.bride_parents,
  time: data.wedding_time,
  venueName,
  venuePlace: venuePlace.join(", "),
  mapUrl: data.venue_link,
  phone: data.contact_number,
  telUrl: `tel:+${digits}`,
  whatsappUrl: `https://wa.me/${digits}?text=${encodeURIComponent(
    `Hi! I received the wedding invitation for ${groom} & ${bride}.`,
  )}`,
  // Whoever made this website, not the family: the same number as on the Sreeraj & Suji invitation.
  makerUrl: `https://wa.me/918086870169?text=${encodeURIComponent(
    `Hello! I would like to create a wedding invitation website like ${groom} & ${bride}. Please share details!`,
  )}`,
  date: {
    year,
    day,
    startsAt: `${data.wedding_date}T${clock(data.wedding_time)}:00+05:30`,
    endsAt: `${data.wedding_date}T23:59:59+05:30`, // the end of the day, not of the ceremony
    weekday: fmt({ weekday: "long" }),
    monthName: fmt({ month: "long" }),
    long: fmt({ day: "numeric", month: "long", year: "numeric" }),
  },
  calendarUrl: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    `${groom} & ${bride}'s wedding, ${data.wedding_time}`,
  )}&dates=${compact(utc)}/${compact(new Date(utc.getTime() + 864e5))}&location=${encodeURIComponent(data.venue)}`,
};
