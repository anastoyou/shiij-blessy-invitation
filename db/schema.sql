CREATE TABLE IF NOT EXISTS rsvps (
  id          uuid PRIMARY KEY,
  name        text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
  attending   boolean NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- One row per browser that opened the invitation. The place is approximate; no IP address is kept.
CREATE TABLE IF NOT EXISTS visitors (
  id          uuid PRIMARY KEY,
  city        text,
  country     text,
  visits      integer NOT NULL DEFAULT 1,
  first_seen  timestamptz NOT NULL DEFAULT now(),
  last_seen   timestamptz NOT NULL DEFAULT now()
);
