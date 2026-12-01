import config from "../../config";
import { pool } from "../../db";
import { AuthPayload, LoginPayoad } from "./auth.interface";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import AppError from "../../utils/AppError";

const registerUserToDB = async (payload: AuthPayload) => {
  const { name, email, password, role } = payload;

  const hashedPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `
        INSERT INTO users (name, email, password, role)
        VALUES ($1, $2, $3, COALESCE($4, 'attendee'))
        RETURNING id, name, email, role, created_at, updated_at
        `,
    [name, email, hashedPassword, role ?? null],
  );
  return result.rows[0];
};

const loginUser = async (payload: LoginPayoad) => {
  const { email, password } = payload;

  const user = await pool.query(
    `
    SELECT id, name, email, role, password FROM users WHERE email=$1
    `,
    [email],
  );

  if (user.rowCount === 0) {
    throw new AppError(401, "Invalid email or password");
  }

  const matchPassword = await bcrypt.compare(password, user.rows[0]!.password);
  if (!matchPassword) {
    throw new AppError(401, "Invalid email or password");
  }

  const jwtPayload = {
    id: user.rows[0]!.id,
    role: user.rows[0]!.role,
  };

  const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: config.jwt_expires_in,
  });

  const { password: _pwd, ...userWithoutPassword } = user.rows[0]!;

  return { token: accessToken, user: userWithoutPassword };
};

export const authServices = {
  registerUserToDB,
  loginUser,
};
