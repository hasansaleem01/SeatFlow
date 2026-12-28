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
    createMovieSchema,
} from "./movie.validator.js";

import {
    addMovie,
} from "./movie.controller.js";

const router = Router();

router.post(
    "/",
    authenticate,
    authorize(Role.ADMIN),
    validate(createMovieSchema),
    addMovie
);

export default router;