import { pool } from './dbConnection.js';
export async function addDowntimes(downtimes) {
    if (downtimes.length === 0)
        return;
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
    }
    catch (error) {
        await pool.query('ROLLBACK');
        throw error;
    }
}
export async function getDowntimeCauses() {
    try {
        const { rows } = await pool.query(`SELECT * FROM downtime_causes`);
        return rows;
    }
    catch (e) {
        console.error('Error getting preventives:', e);
        throw 'Database error while fetching downtime causes';
    }
}
export async function getMachines() {
    try {
        const { rows } = await pool.query(`SELECT * FROM machines`);
        return rows;
    }
    catch (e) {
        console.error('Error getting preventives:', e);
        throw 'Database error while fetching downtime causes';
    }
}
export async function getDowntimes() {
    const offset = 0;
    try {
        const { rows } = await pool.query(`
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
    `, [offset]);
        return rows;
    }
    catch (e) {
        console.error('Error getting downtimes:', e);
        throw new Error('Database error while fetching downtimes');
    }
}
export async function getDowntimesFromTheLast24Hours() {
    try {
        const { rows } = await pool.query(`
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
    }
    catch (e) {
        console.error('Error getting downtimes from the last 24 hours:', e);
        throw new Error('Database error while fetching downtimes from the last 24 hours');
    }
}
export async function getDowntimesFromDate(date) {
    try {
        const { rows } = await pool.query(`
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
      `, [date]);
        return rows;
    }
    catch (e) {
        console.error('Error getting downtimes from date:', e);
        throw new Error('Database error while fetching downtimes from the specified date');
    }
}
