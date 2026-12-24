import express from "express";
import cors from "cors";
import helmet from "helmet";

import cookieParser from "cookie-parser";

import { ApiResponse } from "./utils/ApiResponse.utils.js";
import { ApiError } from "./utils/ApiError.utils.js";

import { errorHandler } from "./middlewares/error.middleware.js";
import { notFound } from "./middlewares/notFound.middleware.js";
import authRoutes from "./modules/auth/auth.routes.js";

const app = express();

app.use(helmet());

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

app.use("/api/v1/auth", authRoutes);

app.use(notFound);

app.use(errorHandler);

app.get("/health", (req, res) => {
    return res.status(200).json(
        new ApiResponse(
            {
                status: "healthy"
            },
            "Server is running successfully"
        )
    );
    
});

// Temporary development tests
if (process.env.NODE_ENV === "development") {
    app.get("/test-error", async (req, res) => {
        throw new ApiError(
            404,
            "User not found",
            "USER_NOT_FOUND"
        );
    });

    app.get("/test-server-error", async (req, res) => {
        throw new Error("Unexpected test failure");
    });
}

// Register feature routes above these middlewares.

app.use(notFound);

app.use(errorHandler);

export default app;