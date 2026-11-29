import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import AppError from "../../utils/AppError";
import { bookingService } from "./booking.service";
import parseId from "../../utils/parseId";

const bookEvent = async (req: Request, res: Response) => {
  try {
    const booking = await bookingService.bookEventInDB(req.body, req.user!.id);

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: booking,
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

const getMyBookings = async (req: Request, res: Response) => {
  try {
    const bookings = await bookingService.getUserBookingsFromDB(req.user!.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: bookings,
    });
  } catch (error) {
    sendResponse(res, {
      statusCode: 500,
      success: false,
      message: "Internal Server Error",
    });
  }
};

const cancelBooking = async (req: Request, res: Response) => {
  try {
    const id = parseId(req.params.id);

    if (id === null) {
      return sendResponse(res, {
        statusCode: 400,
        success: false,
        message: "Invalid booking id",
      });
    }

    const booking = await bookingService.cancelBookingInDB(id, req.user!.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: booking,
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

export const bookingController = {
  bookEvent,
  getMyBookings,
  cancelBooking,
};
