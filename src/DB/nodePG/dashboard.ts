import { AppError } from '../../middlewares/errorHandler.js';
import { pool } from './dbConnection.js';


interface IDowntimePerMachine {
  machine_name: string;
  causes: {
    cause_name: string;
    minutes: number;
  }[];
}

export async function getDowntimesPerMachine(
  initialDate: Date,
  finalDate: Date
): Promise<IDowntimePerMachine[]> {

  try {
    const { rows } = await pool.query<IDowntimePerMachine>(/* sql */`
      WITH machine_causes AS (
        SELECT
          m.machine_id,
          m.name AS machine_name,
          dc.description AS cause_name,

          COALESCE(
            SUM(
              EXTRACT(
                EPOCH FROM (
                  LEAST(
                    COALESCE(d.finished_at, $2::timestamptz),
                    $2::timestamptz
                  )
                  -
                  GREATEST(d.started_at, $1::timestamptz)
                )
              ) / 60
            ),
            0
          )::int AS minutes

        FROM machines m

        LEFT JOIN downtimes d
          ON d.machine_id = m.machine_id
          AND d.started_at < $2::timestamptz
          AND COALESCE(d.finished_at, $2::timestamptz) > $1::timestamptz

        LEFT JOIN downtime_causes dc
          ON dc.cause_id = d.cause_id

        GROUP BY
          m.machine_id,
          m.name,
          dc.description
      )

      SELECT
        machine_name,

        COALESCE(
          JSONB_AGG(
            JSONB_BUILD_OBJECT(
              'cause_name', cause_name,
              'minutes', minutes
            )
            ORDER BY cause_name
          ) FILTER (WHERE cause_name IS NOT NULL),
          '[]'::jsonb
        ) AS causes

      FROM machine_causes

      GROUP BY machine_id, machine_name

      ORDER BY
        split_part(machine_name, ' ', 1) ASC,
        NULLIF(split_part(machine_name, ' ', 2), '')::int ASC NULLS LAST,
        machine_name ASC
    `, [initialDate, finalDate]);

    return rows;

  } catch (e) {
    throw new AppError(getDowntimesPerMachine.name, e);
  }
}

