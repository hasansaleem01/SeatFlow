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
    theatreParamsSchema,
} from "../theatres/theatre.validator.js";

import {
    createScreenSchema,
} from "./screen.validator.js";

import {
    addScreen,
    listTheatreScreens,
} from "./screen.controller.js";

const router = Router({
    mergeParams: true,
});

router.post(
    "/",
    authenticate,
    authorize(Role.ORGANISER),
    validate(theatreParamsSchema, "params"),
    validate(createScreenSchema),
    addScreen
);

router.get(
    "/",
    authenticate,
    authorize(Role.ORGANISER),
    validate(theatreParamsSchema, "params"),
    listTheatreScreens
);

export default router;
