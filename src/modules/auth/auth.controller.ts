import type { Response, Request } from "express";
import sendResponse from "../../utils/sendResponse";
import { authServices } from "./auth.service";

const registerUser = async (req: Request, res: Response) => {
  try {
    const user = await authServices.registerUserToDB(req.body);
    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "User Created Successfully",
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

export const authController = {
  registerUser,
};
