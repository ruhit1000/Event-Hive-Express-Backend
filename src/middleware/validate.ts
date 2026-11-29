import { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";

const validate = (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction) => {
  const result = schema.safeParse(req.body ?? {});

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Validation Error",
      errors: result.error.issues.map((i) => ({
        field: i.path.join(".") || "body",
        message: i.message,
      })),
    });
  }

  req.body = result.data;
  next();
};

export default validate;