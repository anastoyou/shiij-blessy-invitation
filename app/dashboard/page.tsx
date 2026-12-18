import type { Metadata } from "next";
import { connection } from "next/server";
import { countVisits, listRsvps } from "@/lib/db";
import Guests from "./Guests";

export const metadata: Metadata = {
  title: "Guest replies",
  robots: { index: false, follow: false },
};

export default async function Dashboard() {
  await connection(); // always read fresh replies
  const [rsvps, visits] = await Promise.all([
    listRsvps(),
    countVisits().catch((e) => {
      console.error("Visits couldn't be loaded", e);
      return null; // the replies matter more, so still show them
    }),
  ]);
  return <Guests rsvps={rsvps} visits={visits} />;
}
