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
    createTheatreSchema,
    updateTheatreSchema,
    theatreParamsSchema,
    updateTheatreStatusSchema,
    theatreQuerySchema,
} from "./theatre.validator.js";

import {
    addTheatre,
    listMyTheatres,
    editTheatre,
    removeTheatre,
    listPendingTheatres,
    modifyTheatreStatus,
    listPublicTheatres,
getPublicTheatre,
} from "./theatre.controller.js";

const router = Router();

// Create theatre
router.post(
    "/",
    authenticate,
    authorize(Role.ORGANISER),
    validate(createTheatreSchema),
    addTheatre
);

// Retrieve owned theatres
router.get(
    "/mine",
    authenticate,
    authorize(Role.ORGANISER),
    listMyTheatres
);

// Admin - retrieve pending applications
router.get(
    "/pending",
    authenticate,
    authorize(Role.ADMIN),
    listPendingTheatres
);

// Admin - change theatre status
router.patch(
    "/:theatreId/status",
    authenticate,
    authorize(Role.ADMIN),
    validate(theatreParamsSchema, "params"),
    validate(updateTheatreStatusSchema),
    modifyTheatreStatus
);

// Update owned theatre
router.patch(
    "/:theatreId",
    authenticate,
    authorize(Role.ORGANISER),
    validate(theatreParamsSchema, "params"),
    validate(updateTheatreSchema),
    editTheatre
);

// Soft-delete owned theatre
router.delete(
    "/:theatreId",
    authenticate,
    authorize(Role.ORGANISER),
    validate(theatreParamsSchema, "params"),
    removeTheatre
);

// Public theatre discovery
router.get(
    "/",
    validate(theatreQuerySchema, "query"),
    listPublicTheatres
);

// Public theatre details
router.get(
    "/:theatreId",
    validate(theatreParamsSchema, "params"),
    getPublicTheatre
);

export default router;