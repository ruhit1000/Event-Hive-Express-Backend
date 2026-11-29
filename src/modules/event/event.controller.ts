import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { eventService } from "./event.service";

const addNewEvent = async (req: Request, res: Response) => {
  try {
    const event = await eventService.addNewEventToDB(req.body, req.user!.id);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Event created successfully",
      data: event,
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

const getAllEvents = async (req: Request, res: Response) => {
  try {
    // Only accept a non-empty string (?search=a&search=b would give an array)
    const search =
      typeof req.query.search === "string" && req.query.search.trim() !== ""
        ? req.query.search.trim()
        : undefined;

    const events = await eventService.getAllEventsFromDB(search);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: events,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: "Internal server error",
    });
  }
};

export const eventController = {
  addNewEvent,
  getAllEvents,
};
