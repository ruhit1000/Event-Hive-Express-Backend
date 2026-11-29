import { Router } from "express";
import auth from "../../middleware/auth";
import { USER_ROLE } from "../../types";
import validate from "../../middleware/validate";
import { createBookingSchema } from "./booking.validation";
import { bookingController } from "./booking.controller";

const router = Router();

router.post(
  "/",
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  validate(createBookingSchema),
  bookingController.bookEvent,
);
router.get(
  "/",
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  bookingController.getMyBookings,
);
router.patch(
  "/:id/cancel",
  auth(USER_ROLE.attendee, USER_ROLE.organizer),
  bookingController.cancelBooking,
);

export const bookingRoute = router;
