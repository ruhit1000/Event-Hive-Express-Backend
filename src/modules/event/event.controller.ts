import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { eventService } from "./event.service";

const addNewEvent = async (req: Request, res: Response) => {
  try {
    // const event = await eventService.addNewEventToDB(req.body) 
    console.log("Event POST API Hited")
    // console.log(req.user)
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

export const eventController = {
  addNewEvent,
};
