CREATE TABLE IF NOT EXISTS reservations (
  id uuid PRIMARY KEY,
  reference text NOT NULL UNIQUE,
  mission_id text NOT NULL,
  cabin text NOT NULL,
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  party_size integer NOT NULL CHECK (party_size BETWEEN 1 AND 6),
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
