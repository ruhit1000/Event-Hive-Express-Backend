import type { Request, Response, NextFunction } from "express";
import sendResponse from "../utils/sendResponse";
import jwt, { JwtPayload } from "jsonwebtoken";
import config from "../config";
import { pool } from "../db";

const auth = async (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers.authorization;
  if (!token) {
    return sendResponse(res, {
      statusCode: 401,
      success: false,
      message: "Unauthorized Access",
    });
  }
  const decode = jwt.verify(token, config.jwt_secret) as JwtPayload;

  const result = await pool.query(
    `
        SELECT id, name, email, role FROM users WHERE id= $1
        `,
    [decode.id],
  );

  if (result.rowCount === 0) {
    return sendResponse(res, {
      statusCode: 404,
      success: false,
      message: "User Not Found!!",
    });
  }
  req.user = decode;

  next();
};

export default auth;
