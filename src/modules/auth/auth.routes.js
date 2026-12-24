import { Router } from "express";

import {
    registerSchema,
    loginSchema,
} from "./auth.validator.js";

import {
    register,
    login,
    getCurrentUser,
    refreshAccessToken,
    logout,
    logoutAll,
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

router.post(
    "/refresh",
    refreshAccessToken
);

router.post(
    "/logout",
    authenticate,
    logout
);

router.post(
    "/logout-all",
    authenticate,
    logoutAll
);

export default router;