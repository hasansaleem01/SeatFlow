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
    updateMovieSchema,
    movieParamsSchema,
    movieQuerySchema,
} from "./movie.validator.js";

import {
    addMovie,
    getMovie,
    editMovie,
    removeMovie,
    listMovies,
} from "./movie.controller.js";

const router = Router();

// Create movie
router.post(
    "/",
    authenticate,
    authorize(Role.ADMIN),
    validate(createMovieSchema),
    addMovie
);

// Public movie discovery
router.get(
    "/",
    validate(movieQuerySchema, "query"),
    listMovies
);

// Get movie by ID
router.get(
    "/:movieId",
    validate(movieParamsSchema, "params"),
    getMovie
);

// Update movie
router.patch(
    "/:movieId",
    authenticate,
    authorize(Role.ADMIN),
    validate(movieParamsSchema, "params"),
    validate(updateMovieSchema),
    editMovie
);

// Soft delete movie
router.delete(
    "/:movieId",
    authenticate,
    authorize(Role.ADMIN),
    validate(movieParamsSchema, "params"),
    removeMovie
);

export default router;