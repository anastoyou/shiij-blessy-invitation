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
