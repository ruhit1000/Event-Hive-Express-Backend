import { Pool } from "pg";
import config from "../config";

export const pool = new Pool({
  connectionString: config.connection_string,
});

export const initDB = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        name        VARCHAR(100) NOT NULL,
        email       VARCHAR(255) NOT NULL UNIQUE,
        password    TEXT NOT NULL,
        role        VARCHAR(20) NOT NULL DEFAULT 'attendee'
                    CHECK (role IN ('attendee', 'organizer')),
        created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE OR REPLACE FUNCTION set_updated_at()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = NOW();
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;

      DROP TRIGGER IF EXISTS users_set_updated_at ON users;
      CREATE TRIGGER users_set_updated_at
      BEFORE UPDATE ON users
      FOR EACH ROW
      EXECUTE FUNCTION set_updated_at();

      CREATE TABLE IF NOT EXISTS events (
        id               INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        title            VARCHAR(255) NOT NULL,
        description      TEXT NOT NULL,
        category         VARCHAR(50) NOT NULL,
        date             TIMESTAMPTZ NOT NULL,
        location         TEXT NOT NULL,
        total_seats      INTEGER NOT NULL CHECK (total_seats > 0),
        available_seats  INTEGER NOT NULL,
        price            NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
        organizer_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
        created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT available_seats_range
          CHECK (available_seats >= 0 AND available_seats <= total_seats)
      );

      CREATE INDEX IF NOT EXISTS idx_events_organizer_id ON events(organizer_id);
      CREATE INDEX IF NOT EXISTS idx_events_category ON events(category);
      CREATE INDEX IF NOT EXISTS idx_events_date ON events(date);

      DROP TRIGGER IF EXISTS events_set_updated_at ON events;
      CREATE TRIGGER events_set_updated_at
      BEFORE UPDATE ON events
      FOR EACH ROW
      EXECUTE FUNCTION set_updated_at();
    `);

    console.log("Database initialized");
  } catch (error) {
    console.error("Database init failed:", error);
    process.exit(1);
  }
};