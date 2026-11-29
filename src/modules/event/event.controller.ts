import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { eventService } from "./event.service";
import parseId from "../../utils/parseId";
import AppError from "../../utils/AppError";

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

const getSingleEvent = async (req: Request, res: Response) => {
  try {
    const id = parseId(req.params.id);

    if (id === null) {
      return sendResponse(res, {
        statusCode: 400,
        success: false,
        message: "Invalid event id",
      });
    }

    const event = await eventService.getSingleEventFromDB(id);

    if (!event) {
      return sendResponse(res, {
        statusCode: 404,
        success: false,
        message: "Event not found",
      });
    }

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
      data: event,
    });
  } catch (error: any) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: "Internal server error",
    });
  }
};

const updateEvent = async (req: Request, res: Response) => {
  try {
    const id = parseId(req.params.id);

    if (id === null) {
      return sendResponse(res, {
        statusCode: 400,
        success: false,
        message: "Invalid event id",
      });
    }

    const event = await eventService.updateEventInDB(
      id,
      req.user!.id,
      req.body,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
      data: event,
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

const deleteEvent = async (req: Request, res: Response) => {
  try {
    const id = parseId(req.params.id);

    if (id === null) {
      return sendResponse(res, {
        statusCode: 400,
        success: false,
        message: "Invalid event id",
      });
    }

    await eventService.deleteEventFromDB(id, req.user!.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event Deleted Successfully",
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

export const eventController = {
  addNewEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
