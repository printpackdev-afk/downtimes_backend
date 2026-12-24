import { pool } from "./nodePG/dbConnection.js";
async function main() {
    try {
        await pool.query(`sql

      -- AREAS
      CREATE TABLE IF NOT EXISTS areas (
          area_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          name       TEXT NOT NULL UNIQUE
      );

      -- MACHINES
      CREATE TABLE IF NOT EXISTS machines (
          machine_id  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          name        TEXT NOT NULL,
          area_id     UUID NOT NULL,
          CONSTRAINT fk_machines_area
          FOREIGN KEY (area_id) REFERENCES areas (area_id) ON DELETE CASCADE ON UPDATE CASCADE
      );

      -- DOWNTIME CAUSES
      CREATE TABLE IF NOT EXISTS downtime_causes (
          cause_id     SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          description  TEXT NOT NULL
      );

      CREATE EXTENSION IF NOT EXISTS btree_gist;

      -- DOWNTIMES
      CREATE TABLE IF NOT EXISTS downtimes (
          downtime_id  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          machine_id   UUID NOT NULL,
          cause_id     SMALLINT,
          started_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          details      TEXT,
          finished_at  TIMESTAMPTZ,

          CONSTRAINT fk_downtimes_machine
              FOREIGN KEY (machine_id) REFERENCES machines (machine_id) ON DELETE CASCADE UN UPDATE CASCADE,

          CONSTRAINT fk_downtimes_cause
              FOREIGN KEY (cause_id) REFERENCES downtime_causes (cause_id) ON DELETE CASCADE ON UPDATE CASCADE,

          CONSTRAINT chk_downtimes_dates
              CHECK (finished_at IS NULL OR finished_at >= started_at),

          CONSTRAINT ex_downtimes_no_overlap
              EXCLUDE USING gist (
                  machine_id WITH =,
                  tstzrange(started_at, finished_at, '[)') WITH &&
              )
      );

      CREATE INDEX idx_downtimes_started_at
      ON downtimes (started_at);

      -- USER ROLE ENUM
      DO $$ BEGIN
        CREATE TYPE user_role AS ENUM ('technician','user', 'admin', 'supervisor','visitor');
      EXCEPTION WHEN duplicate_object THEN null; END $$;

      -- USERS
      CREATE TABLE IF NOT EXISTS users (
        user_id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email CITEXT UNIQUE NOT NULL, -- case-insensitive
        password VARCHAR(255) NOT NULL,
        active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP,
        expiration_date TIMESTAMP,
        role user_role NOT NULL DEFAULT 'visitor',
        otp VARCHAR(6),
        buffer TEXT
      );

      CREATE INDEX idx_users_email
      ON users (email);


    `);
        // await pool.query(`
        //   CREATE TABLE IF NOT EXISTS logs (
        //     date TIMESTAMP NOT NULL
        //     level TEXT
        //     message TEXT
        //     data TEXT
        //   )
        // `);
        console.log('Schema created successfully!');
    }
    catch (error) {
        console.error('Error setting up database:', error);
    }
}
main();
