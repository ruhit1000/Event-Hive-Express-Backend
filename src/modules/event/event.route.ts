import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth";
import { USER_ROLE } from "../../types";
import validate from "../../middleware/validate";
import { createEventSchema, updateEventSchema } from "./event.validation";

const router = Router();

router.post("/", auth(USER_ROLE.organizer), validate(createEventSchema), eventController.addNewEvent);
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getSingleEvent);
router.patch(
  "/:id",
  auth(USER_ROLE.organizer),
  validate(updateEventSchema),
  eventController.updateEvent,
);
router.delete("/:id", auth(USER_ROLE.organizer), eventController.deleteEvent);

export const eventRoute = router;
