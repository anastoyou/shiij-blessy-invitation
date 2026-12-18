# Shijin & Blessy: wedding invitation

Next.js, Framer Motion and Neon Postgres.

- `/` is the invitation, `/dashboard` (or `/admin`) lists guest replies
- Names, date, venue and phone number live in `data.json`. Add `"wedding_time": "11:00 AM"` there to show a time.
- The database table is defined in `db/schema.sql`, and the connection is in `lib/db.ts`

```
npm install
npm run dev
```
