import { Router } from "express";

import { registerSchema } from "./auth.validator.js";

import { validate } from "../../middlewares/validate.middleware.js";

import { register } from "./auth.controller.js";

const router = Router();

router.post(
    "/register",
    validate(registerSchema),
    register
);

export default router;