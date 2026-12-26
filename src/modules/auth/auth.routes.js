import { Router } from "express";
import { Role } from "@prisma/client";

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

import {
    authorize,
} from "../../middlewares/authorize.middleware.js";

import {
    ApiResponse,
} from "../../utils/ApiResponse.utils.js";

import {
    validate,
} from "../../middlewares/validate.middleware.js";

import {
    authenticate,
} from "../../middlewares/auth.middleware.js";

const router = Router();

// Authentication routes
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

// Development-only RBAC tests
if (process.env.NODE_ENV === "development") {

    router.get(
        "/admin-test",
        authenticate,
        authorize(Role.ADMIN),
        (req, res) => {
            return res.status(200).json(
                new ApiResponse(
                    {
                        role: req.user.role,
                    },
                    "Admin access granted"
                )
            );
        }
    );

    router.get(
        "/organiser-test",
        authenticate,
        authorize(Role.ADMIN, Role.ORGANISER),
        (req, res) => {
            return res.status(200).json(
                new ApiResponse(
                    {
                        role: req.user.role,
                    },
                    "Organiser access granted"
                )
            );
        }
    );

    router.get(
        "/customer-test",
        authenticate,
        authorize(Role.USER),
        (req, res) => {
            return res.status(200).json(
                new ApiResponse(
                    {
                        role: req.user.role,
                    },
                    "Customer access granted"
                )
            );
        }
    );
}

export default router;