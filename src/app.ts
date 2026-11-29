import express, {
  type Application,
  type Request,
  type Response,
} from "express";
const app: Application = express();
import cors from "cors";
import { authRoute } from "./modules/auth/auth.route";
import { eventRoute } from "./modules/event/event.route";
import globalErrorHandler from "./middleware/globalErrorHandler";
import { bookingRoute } from "./modules/booking/booking.route";

const corsOption = {
  origin: [],
  optionsSuccessStatus: 200,
};
app.use(cors(corsOption));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/bookings", bookingRoute);

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is the root route",
    author: "Ruhit Paul",
  });
});

// Global Error Handling Middleware
app.use(globalErrorHandler);

export default app;
