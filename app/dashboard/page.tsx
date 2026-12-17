import type { Metadata } from "next";
import { connection } from "next/server";
import { listRsvps } from "@/lib/db";
import Guests from "./Guests";

export const metadata: Metadata = {
  title: "Guest replies",
  robots: { index: false, follow: false },
};

export default async function Dashboard() {
  await connection(); // always read fresh replies
  return <Guests rsvps={await listRsvps()} />;
}
