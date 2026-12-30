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
    seatParamsSchema,
    updateSeatSchema,
} from "./seat.validator.js";

import {
    editSeat,
} from "./seat.controller.js";

const router = Router();

router.patch(
    "/:seatId",
    authenticate,
    authorize(Role.ORGANISER),
    validate(seatParamsSchema, "params"),
    validate(updateSeatSchema),
    editSeat
);

export default router;