import { saveVisit } from "@/lib/db";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The host (Vercel, or Cloudflare) works out a rough place from the connection, so guests are never asked. */
function place(h: Headers) {
  const country = h.get("x-vercel-ip-country") ?? h.get("cf-ipcountry") ?? "";
  if (!/^[A-Z]{2}$/.test(country) || country === "XX") return { city: null, country: null };
  let city = h.get("x-vercel-ip-city") ?? h.get("cf-ipcity") ?? "";
  try {
    city = decodeURIComponent(city); // Vercel sends "New%20Delhi"
  } catch {}
  return { city: city.trim().slice(0, 80) || null, country };
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (typeof body?.id !== "string" || !UUID.test(body.id)) return new Response(null, { status: 400 });
  if (/bot|crawl|spider/i.test(req.headers.get("user-agent") ?? "")) return new Response(null, { status: 204 });

  const { city, country } = place(req.headers);
  try {
    await saveVisit(body.id, city, country);
    return new Response(null, { status: 204 });
  } catch (e) {
    console.error("Visit save failed", e);
    return new Response(null, { status: 500 });
  }
}
