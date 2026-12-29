import { Router } from "express";

import {
    listCities,
} from "./theatre.controller.js";

const router = Router();

router.get("/", listCities);

export default router;