import { saveRsvp } from "@/lib/db";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim().replace(/\s+/g, " ") : "";

  if (!name || name.length > 80)
    return Response.json({ error: "Please enter your name (up to 80 letters)." }, { status: 400 });
  if (typeof body.attending !== "boolean")
    return Response.json({ error: "Please choose whether you can come." }, { status: 400 });
  if (typeof body.id !== "string" || !UUID.test(body.id))
    return Response.json({ error: "Please reload the page and try again." }, { status: 400 });

  try {
    await saveRsvp(body.id, name, body.attending);
    return Response.json({ ok: true });
  } catch (e) {
    console.error("RSVP save failed", e);
    return Response.json(
      { error: "Your reply wasn't saved. Please try again in a moment." },
      { status: 500 },
    );
  }
}
