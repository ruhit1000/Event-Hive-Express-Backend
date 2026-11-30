import type { Request, Response, NextFunction } from "express";
import sendResponse from "../utils/sendResponse";
import jwt, { JwtPayload } from "jsonwebtoken";
import config from "../config";
import { pool } from "../db";
import { Role } from "../types";

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      const token = authHeader?.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : authHeader?.trim();

      if (!token) {
        return sendResponse(res, {
          statusCode: 401,
          success: false,
          message: "Unauthorized Access",
        });
      }

      let decode: JwtPayload;
      try {
        decode = jwt.verify(token, config.jwt_secret) as JwtPayload;
      } catch {
        return sendResponse(res, {
          statusCode: 401,
          success: false,
          message: "Unauthorized Access",
        });
      }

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
      if (roles.length && !roles.includes(result.rows[0].role)) {
        return sendResponse(res, {
          statusCode: 403,
          success: false,
          message: "Forbidden: You do not have permission to access this resource",
        });
      }

      req.user = decode;

      next();
    } catch (error) {
      next(error);
    }
  };
};

export default auth;
