import { pool } from "../../db";
import AppError from "../../utils/AppError";
import { IBooking } from "./booking.interface";

const bookEventInDB = async (payload: IBooking, userId: number) => {
  const { event_id, tickets_booked } = payload;
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const found = await client.query(
      `SELECT organizer_id, date, available_seats
       FROM events WHERE id = $1 FOR UPDATE`,
      [event_id],
    );

    if (found.rowCount === 0) throw new AppError(404, "Event not found");

    const event = found.rows[0];

    if (event.organizer_id === userId) {
      throw new AppError(403, "Organizers cannot book their own events");
    }

    if (event.date.getTime() <= Date.now()) {
      throw new AppError(
        400,
        "Cannot book tickets for an event that has already passed",
      );
    }

    if (event.available_seats < tickets_booked) {
      throw new AppError(400, "Insufficient seats available");
    }

    await client.query(
      `UPDATE events SET available_seats = available_seats - $1 WHERE id = $2`,
      [tickets_booked, event_id],
    );

    const booking = await client.query(
      `
      INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
      SELECT id, $2::int, $3::int, price * $3::int
      FROM events
      WHERE id = $1
      RETURNING id, event_id, attendee_id, tickets_booked, total_price,
                status, created_at, updated_at
      `,
      [event_id, userId, tickets_booked],
    );

    await client.query("COMMIT");
    return booking.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const getUserBookingsFromDB = async (userId: number) => {
  const result = await pool.query(
    `
    SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
           e.id       AS event_id,
           e.title    AS event_title,
           e.date     AS event_date,
           e.location AS event_location
    FROM bookings b
    JOIN events e ON e.id = b.event_id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC, b.id DESC
    `,
    [userId],
  );

  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const cancelBookingInDB = async (bookingId: number, userId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const found = await client.query(
      `SELECT event_id, attendee_id FROM bookings WHERE id = $1`,
      [bookingId],
    );

    if (found.rowCount === 0) throw new AppError(404, "Booking not found");

    const { event_id, attendee_id } = found.rows[0];

    if (attendee_id !== userId) {
      throw new AppError(403, "You can only cancel your own bookings");
    }

    const eventResult = await client.query(
      `SELECT date FROM events WHERE id = $1 FOR UPDATE`,
      [event_id],
    );

    if (eventResult.rowCount === 0)
      throw new AppError(404, "Booking not found");

    const bookingResult = await client.query(
      `SELECT status, tickets_booked FROM bookings WHERE id = $1 FOR UPDATE`,
      [bookingId],
    );

    if (bookingResult.rowCount === 0)
      throw new AppError(404, "Booking not found");

    const { status, tickets_booked } = bookingResult.rows[0];

    if (status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }

    if (eventResult.rows[0].date.getTime() <= Date.now()) {
      throw new AppError(
        400,
        "Cannot cancel a booking after the event has started",
      );
    }

    const updated = await client.query(
      `
      UPDATE bookings
      SET status = 'cancelled'
      WHERE id = $1
      RETURNING id, event_id, attendee_id, tickets_booked, total_price,
                status, created_at, updated_at
      `,
      [bookingId],
    );

    await client.query(
      `UPDATE events SET available_seats = available_seats + $1 WHERE id = $2`,
      [tickets_booked, event_id],
    );

    await client.query("COMMIT");
    return updated.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  bookEventInDB,
  getUserBookingsFromDB,
  cancelBookingInDB,
};
