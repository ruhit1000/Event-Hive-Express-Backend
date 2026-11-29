import { Router } from "express";
import { authController } from "./auth.controller";
import validate from "../../middleware/validate";
import { loginUserSchema, registerUserSchema } from "./auth.validation";

const route = Router();

route.post("/signup", validate(registerUserSchema), authController.registerUser);
route.post("/login", validate(loginUserSchema), authController.loginUser);

export const authRoute = route;