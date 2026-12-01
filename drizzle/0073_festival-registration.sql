CREATE TABLE festival_registrations (
 player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
 neighbourhood_id uuid NOT NULL REFERENCES neighbourhoods(id),
 opens_at timestamptz NOT NULL,
 starts_at timestamptz NOT NULL,
 ends_at timestamptz NOT NULL,
 registered_at timestamptz NOT NULL,
 points integer NOT NULL,
 PRIMARY KEY (player_id, opens_at)
);
