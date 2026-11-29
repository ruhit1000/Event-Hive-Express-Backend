import { pool } from "../../db";
import { UPDATABLE_FIELDS } from "../../types";
import AppError from "../../utils/AppError";
import { IEvent } from "./event.interface";

const addNewEventToDB = async (payload: IEvent, organizerId: number) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const result = await pool.query(
    `
    INSERT INTO events
      (title, description, category, date, location,
       total_seats, available_seats, price, organizer_id)
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING id, title, description, category, date, location,
              total_seats, available_seats, price, organizer_id,
              created_at, updated_at
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId,
    ],
  );

  return result.rows[0];
};

const getAllEventsFromDB = async (search?: string) => {
  const result = await pool.query(
    `
    SELECT id, title, description, category, date, location,
           total_seats, available_seats, price, organizer_id,
           created_at, updated_at
    FROM events
    WHERE $1::text IS NULL
       OR title ILIKE '%' || $1::text || '%'
       OR description ILIKE '%' || $1::text || '%'
    ORDER BY created_at DESC, id DESC
    `,
    [search ?? null],
  );

  return result.rows;
};

const getSingleEventFromDB = async (id: number) => {
  const result = await pool.query(
    `
    SELECT e.id, e.title, e.description, e.category, e.date, e.location,
           e.total_seats, e.available_seats, e.price, e.organizer_id,
           e.created_at, e.updated_at,
           u.name  AS organizer_name,
           u.email AS organizer_email
    FROM events e
    JOIN users u ON u.id = e.organizer_id
    WHERE e.id = $1
    `,
    [id],
  );

  if (result.rowCount === 0) return null;

  const { organizer_name, organizer_email, created_at, updated_at, ...event } =
    result.rows[0];

  return {
    ...event,
    organizer: {
      id: event.organizer_id,
      name: organizer_name,
      email: organizer_email,
    },
    created_at,
    updated_at,
  };
};

const updateEventInDB = async (
  id: number,
  userId: number,
  payload: Partial<IEvent>,
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const found = await client.query(
      `SELECT organizer_id FROM events WHERE id = $1 FOR UPDATE`,
      [id],
    );

    if (found.rowCount === 0) throw new AppError(404, "Event not found");
    if (found.rows[0].organizer_id !== userId) {
      throw new AppError(403, "You can only update your own events");
    }

    const sets: string[] = [];
    const values: unknown[] = [];

    for (const field of UPDATABLE_FIELDS) {
      if (payload[field] !== undefined) {
        values.push(payload[field]);
        sets.push(`${field} = $${values.length}`);
      }
    }

    if (sets.length === 0)
      throw new AppError(400, "At least one field is required");

    // Seat rule: available_seats = new_total - confirmed tickets sold
    if (payload.total_seats !== undefined) {
      const soldResult = await client.query(
        `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [id],
      );

      const available = payload.total_seats - soldResult.rows[0].sold;

      if (available < 0) {
        throw new AppError(
          400,
          "total_seats cannot be lower than tickets already sold",
        );
      }

      values.push(available);
      sets.push(`available_seats = $${values.length}`);
    }

    values.push(id);

    const result = await client.query(
      `
      UPDATE events
      SET ${sets.join(", ")}
      WHERE id = $${values.length}
      RETURNING id, title, description, category, date, location,
                total_seats, available_seats, price, organizer_id,
                created_at, updated_at
      `,
      values,
    );

    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const deleteEventFromDB = async(id: number, userId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const found = await client.query(
      `SELECT organizer_id FROM events WHERE id = $1 FOR UPDATE`,
      [id],
    );

    if (found.rowCount === 0) throw new AppError(404, "Event not found");
    if (found.rows[0].organizer_id !== userId) {
      throw new AppError(403, "You can only delete your own events");
    }

     const bookings = await client.query(
      `
      SELECT EXISTS (
        SELECT 1 FROM bookings
        WHERE event_id = $1 AND status = 'confirmed'
      ) AS has_confirmed
      `,
      [id],
    );

    if (bookings.rows[0].has_confirmed) {
      throw new AppError(400, "Cannot delete an event that has confirmed bookings");
    }

    await client.query(`DELETE FROM events WHERE id = $1`, [id]);

    await client.query("COMMIT");

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally{
    client.release();
  }
}



export const eventService = {
  addNewEventToDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventInDB,
  deleteEventFromDB
};
