import { Router } from "express";

import {
    registerSchema,
    loginSchema
} from "./auth.validator.js";

import {
    register,
    login,
    getCurrentUser
} from "./auth.controller.js";

import { validate } from "../../middlewares/validate.middleware.js";

import { authenticate } from "../../middlewares/auth.middleware.js";

const router = Router();

router.post(
    "/register",
    validate(registerSchema),
    register
);

router.post(
    "/login",
    validate(loginSchema),
    login
);

router.get(
    "/me",
    authenticate,
    getCurrentUser
);

export default router;