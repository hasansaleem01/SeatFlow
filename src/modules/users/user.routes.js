import { Router } from "express";

import {
    getProfile,
    updateProfile,
    changePassword,
} from "./user.controller.js";

import {
    updateProfileSchema,
    changePasswordSchema,
} from "./user.validator.js";

import {
    authenticate,
} from "../../middlewares/auth.middleware.js";

import {
    validate,
} from "../../middlewares/validate.middleware.js";

const router = Router();

router.get(
    "/me",
    authenticate,
    getProfile
);

router.patch(
    "/me",
    authenticate,
    validate(updateProfileSchema),
    updateProfile
);

router.patch(
    "/change-password",
    authenticate,
    validate(changePasswordSchema),
    changePassword
);

export default router;