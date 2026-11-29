import { pool } from "../../db";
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

export const eventService = {
  addNewEventToDB,
  getAllEventsFromDB,
};
