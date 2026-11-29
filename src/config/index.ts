import dotenv from "dotenv";
import path from "path";
import type { SignOptions } from "jsonwebtoken";

dotenv.config({ path: path.join(process.cwd(), ".env") });

const jwtExpiresIn = process.env.JWT_EXPIRES_IN;

if (!jwtExpiresIn) {
  throw new Error("JWT_EXPIRES_IN environment variable is required");
}

const config = {
  port: process.env.PORT as string,
  nodeEnv: process.env.NODE_ENV as string,
  connection_string: process.env.DATABASE_URL as string,
  jwt_secret: process.env.JWT_SECRET as string,
  jwt_expires_in: jwtExpiresIn as NonNullable<SignOptions["expiresIn"]>,
};

export default config;
