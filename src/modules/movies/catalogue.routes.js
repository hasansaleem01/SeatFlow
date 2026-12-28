import { Router } from "express";

import {
    listGenres,
    listLanguages,
} from "./movie.controller.js";

const router = Router();

router.get(
    "/genres",
    listGenres
);

router.get(
    "/languages",
    listLanguages
);

export default router;