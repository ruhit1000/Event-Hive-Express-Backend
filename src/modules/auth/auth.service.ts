import { pool } from "../../db";
import { AuthPayload } from "./auth.interface";

const registerUserToDB = async (payload: AuthPayload) => {
  const { name, email, password, role } = payload;
  const result = await pool.query(
    `
        INSERT INTO users (name, email, password, role)
        VALUES ($1, $2, $3, COALESCE($4, 'attendee'))
        RETURNING id, name, email, role, created_at, updated_at
        `,
    [name, email, password, role ?? null],
  );
  return result.rows[0];
};

export const authServices = {
  registerUserToDB,
};
