import "server-only";
import { neon } from "@neondatabase/serverless";

// Server-only: importing this file from browser code fails the build.
const DATABASE_URL =
  "postgresql://neondb_owner:npg_OXdT6pWSnU4I@ep-quiet-tree-bir549em-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

const sql = neon(DATABASE_URL);

export type Rsvp = { id: string; name: string; attending: boolean; updatedAt: string };

/** One row per reply id, so a guest who changes their mind updates their reply. */
export async function saveRsvp(id: string, name: string, attending: boolean) {
  await sql`
    INSERT INTO rsvps (id, name, attending) VALUES (${id}, ${name}, ${attending})
    ON CONFLICT (id) DO UPDATE
      SET name = EXCLUDED.name, attending = EXCLUDED.attending, updated_at = now()`;
}

export async function listRsvps(): Promise<Rsvp[]> {
  const rows = await sql`
    SELECT id, name, attending, updated_at FROM rsvps ORDER BY updated_at DESC`;
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    attending: r.attending,
    updatedAt: new Date(r.updated_at).toISOString(),
  }));
}

export type Visits = { people: number; visits: number; places: { name: string; people: number }[] };

/** One row per browser; coming back adds to its visits and refreshes its place when one is known. */
export async function saveVisit(id: string, city: string | null, country: string | null) {
  await sql`
    INSERT INTO visitors (id, city, country) VALUES (${id}, ${city}, ${country})
    ON CONFLICT (id) DO UPDATE
      SET visits = visitors.visits + 1, last_seen = now(),
          city = CASE WHEN EXCLUDED.country IS NULL THEN visitors.city ELSE EXCLUDED.city END,
          country = COALESCE(EXCLUDED.country, visitors.country)`;
}

export async function countVisits(): Promise<Visits> {
  const rows = await sql`
    SELECT city, country, count(*)::int AS people, sum(visits)::int AS visits
    FROM visitors GROUP BY city, country ORDER BY people DESC, city`;
  const countries = new Intl.DisplayNames("en", { type: "region" });
  return {
    people: rows.reduce((n, r) => n + r.people, 0),
    visits: rows.reduce((n, r) => n + r.visits, 0),
    places: rows.map((r) => ({
      name: [r.city, r.country && countries.of(r.country)].filter(Boolean).join(", ") || "Location not known",
      people: r.people,
    })),
  };
}
