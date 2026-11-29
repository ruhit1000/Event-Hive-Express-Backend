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
      data: user
    });
  } catch (error: any) {
    if (error.code === "23505") {
      sendResponse(res, {
        statusCode: 409,
        success: false,
        message: "Email already exists",
      });
      return;
    }
    if (error.code === "23514") {
      sendResponse(res, {
        statusCode: 400,
        success: false,
        message: "Role must be attendee or organizer",
      });
      return;
    }
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

const loginUser = async(req: Request, res: Response)=> {
  try {
    const result= await authServices.loginUser(req.body)
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Login Successfull",
      data: result
    })
    
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message,
      error: error,
    })
  }
}

export const authController = {
  registerUser,
  loginUser
};
