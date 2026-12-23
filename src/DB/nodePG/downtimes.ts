import { pool } from './dbConnection.js';

export interface INewDowntime {
  downtime_id?: string;
  machine_id: string;
  cause_id: number;
  started_at: Date;
  details: string | null;
  finished_at: Date | null;
}

export interface IDowntimeDB {
  downtime_id: string;
  machine_id: string;
  machine_name: string;
  cause_id: number;
  cause_description: string;
  started_at: Date;
  details: string | null;
  finished_at: Date | null;
}

export async function addDowntimes(downtimes: INewDowntime[]): Promise<void> {
  if (downtimes.length === 0) return;

  try {

    const query = `
      INSERT INTO downtimes (
        downtime_id,
        machine_id,
        cause_id,
        started_at,
        details,
        finished_at
      )
      VALUES (
        COALESCE($1::UUID, gen_random_uuid()),
        $2, $3, COALESCE($4::TIMESTAMPTZ, NOW()), $5, $6
      )
      ON CONFLICT (downtime_id)
      DO UPDATE SET
        machine_id = EXCLUDED.machine_id,
        cause_id = EXCLUDED.cause_id,
        started_at = EXCLUDED.started_at,
        details = EXCLUDED.details,
        finished_at = EXCLUDED.finished_at;
    `;

    for (const downtime of downtimes) {
      await pool.query(query, [
        downtime.downtime_id,
        downtime.machine_id,
        downtime.cause_id,
        downtime.started_at,
        downtime.details,
        downtime.finished_at,
      ]);
    }

    await pool.query('COMMIT');
    console.log('success');
  } catch (error) {
    await pool.query('ROLLBACK');
    throw error;
  }
}

interface IDowntimeCause {
  cause_id: number;
  description: string;
}
export async function getDowntimeCauses(): Promise<IDowntimeCause[]> {
  try {
    const { rows } = await pool.query<IDowntimeCause>(
      `SELECT * FROM downtime_causes`,
    );
    return rows;
  } catch (e) {
    console.error('Error getting preventives:', e);
    throw 'Database error while fetching downtime causes';
  }
}

interface IMachine {
  machineId: string;
  name: string;
  area: string;
}
export async function getMachines(): Promise<IMachine[]> {
  try {
    const { rows } = await pool.query<IMachine>(`SELECT * FROM machines`);
    return rows;
  } catch (e) {
    console.error('Error getting preventives:', e);
    throw 'Database error while fetching downtime causes';
  }
}

export async function getDowntimes(): Promise<INewDowntime[]> {
  const offset=0;
  try {
    const { rows } = await pool.query<INewDowntime>(`
      SELECT
        d.downtime_id,
        d.machine_id,
        m.name AS machine_name,
        d.cause_id,
        dc.description AS cause_description,
        d.started_at,
        d.details,
        d.finished_at
      FROM downtimes d
      LEFT JOIN machines m
        ON d.machine_id = m.machine_id
      LEFT JOIN downtime_causes dc
        ON d.cause_id = dc.cause_id
      ORDER BY
        d.started_at::date DESC,
        split_part(m.name, ' ', 1) ASC,
        NULLIF(split_part(m.name, ' ', 2), '')::int DESC NULLS LAST     
      LIMIT 50 OFFSET $1
    `,
      [offset]
  );

    return rows;
  } catch (e) {
    console.error('Error getting downtimes:', e);
    throw new Error('Database error while fetching downtimes');
  }
}

export async function getDowntimesFromTheLast24Hours(): Promise<INewDowntime[]> {
  try {
    const { rows } = await pool.query<INewDowntime>(`
      SELECT
        d.downtime_id,
        d.machine_id,
        m.name AS machine_name,
        d.cause_id,
        dc.description AS cause_description,
        d.started_at,
        DATE(d.started_at) AS downtime_day,
        d.details,
        d.finished_at
      FROM downtimes d
      LEFT JOIN machines m
        ON d.machine_id = m.machine_id
      LEFT JOIN downtime_causes dc
        ON d.cause_id = dc.cause_id
      WHERE d.started_at >= NOW() - INTERVAL '24 hours'
      ORDER BY DATE(d.started_at) AS downtime_day,
      ORDER BY
      d.started_at DESC
    `);

    return rows;
  } catch (e) {
    console.error('Error getting downtimes from the last 24 hours:', e);
    throw new Error('Database error while fetching downtimes from the last 24 hours');
  }
}

export async function getDowntimesFromDate(date: Date): Promise<INewDowntime[]> {
  try {
    const { rows } = await pool.query<INewDowntime>(
      `
      SELECT
        d.downtime_id,
        d.machine_id,
        m.name AS machine_name,
        d.cause_id,
        dc.description AS cause_description,
        d.started_at,
        d.details,
        d.finished_at
      FROM downtimes d
      LEFT JOIN machines m
        ON d.machine_id = m.machine_id
      LEFT JOIN downtime_causes dc
        ON d.cause_id = dc.cause_id
      WHERE d.started_at >= $1
      ORDER BY
        DATE(d.started_at) DESC,
        split_part(m.name, ' ', 1) ASC,
        NULLIF(split_part(m.name, ' ', 2), '')::int DESC NULLS LAST   
      `,
      [date]
    );

    return rows;
  } catch (e) {
    console.error('Error getting downtimes from date:', e);
    throw new Error('Database error while fetching downtimes from the specified date');
  }
}

