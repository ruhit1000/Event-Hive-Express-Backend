import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth";
import { USER_ROLE } from "../../types";

const router = Router();

router.post("/", auth(USER_ROLE.organizer), eventController.addNewEvent);
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getEventByID)

export const eventRoute = router;
