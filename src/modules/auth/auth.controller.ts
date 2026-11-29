import type { Response, Request } from "express";
import sendResponse from "../../utils/sendResponse";
import { authServices } from "./auth.service";
import AppError from "../../utils/AppError";

const registerUser = async (req: Request, res: Response) => {
  try {
    const user = await authServices.registerUserToDB(req.body);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (error: any) {
    if (error.code === "23505") {
      return sendResponse(res, {
        statusCode: 409,
        success: false,
        message: "Email already exists",
      });
    }
    if (error.code === "23514") {
      return sendResponse(res, {
        statusCode: 400,
        success: false,
        message: "Role must be attendee or organizer",
      });
    }
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: "Internal server error",
    });
  }
};

const loginUser = async (req: Request, res: Response) => {
  try {
    const result = await authServices.loginUser(req.body);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    if (error instanceof AppError) {
      return sendResponse(res, {
        statusCode: error.statusCode,
        success: false,
        message: error.message,
      });
    }
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: "Internal server error",
    });
  }
};

export const authController = {
  registerUser,
  loginUser,
};
