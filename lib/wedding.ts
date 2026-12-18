import data from "@/data.json";

const first = (name: string) => name.split(" ")[0];
const digits = data.contact_number.replace(/\D/g, "");
const [year, month, day] = data.wedding_date.split("-").map(Number);
const utc = new Date(Date.UTC(year, month - 1, day));
const fmt = (o: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "UTC" }).format(utc);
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
  // Optional: add "wedding_time": "11:00 AM" to data.json and it appears on the site.
  time: (data as { wedding_time?: string }).wedding_time ?? null,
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
    startsAt: `${data.wedding_date}T00:00:00+05:30`,
    weekday: fmt({ weekday: "long" }),
    monthName: fmt({ month: "long" }),
    long: fmt({ day: "numeric", month: "long", year: "numeric" }),
  },
  calendarUrl: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    `${groom} & ${bride}'s wedding`,
  )}&dates=${compact(utc)}/${compact(new Date(utc.getTime() + 864e5))}&location=${encodeURIComponent(data.venue)}`,
};
