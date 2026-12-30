import { Router } from "express";

import { Role } from "@prisma/client";

import {
    authenticate,
} from "../../middlewares/auth.middleware.js";

import {
    authorize,
} from "../../middlewares/authorize.middleware.js";

import {
    validate,
} from "../../middlewares/validate.middleware.js";

import {
    screenParamsSchema,
    updateScreenSchema,
} from "./screen.validator.js";

import {
    getScreen,
    getSeatLayout,
    editScreen,
    removeScreen,
} from "./screen.controller.js";

const router = Router();

router.use(
    authenticate,
    authorize(Role.ORGANISER)
);

router.get(
    "/:screenId",
    validate(screenParamsSchema, "params"),
    getScreen
);

router.get(
    "/:screenId/seats",
    validate(screenParamsSchema, "params"),
    getSeatLayout
);

router.patch(
    "/:screenId",
    validate(screenParamsSchema, "params"),
    validate(updateScreenSchema),
    editScreen
);

router.delete(
    "/:screenId",
    validate(screenParamsSchema, "params"),
    removeScreen
);

export default router;
