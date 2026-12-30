import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import catalogueRoutes from "./modules/movies/catalogue.routes.js";

import { ApiResponse } from "./utils/ApiResponse.utils.js";
import { ApiError } from "./utils/ApiError.utils.js";

import {
    errorHandler,
} from "./middlewares/error.middleware.js";

import movieRoutes from "./modules/movies/movie.routes.js";

import {
    notFound,
} from "./middlewares/notFound.middleware.js";

import screenRoutes from "./modules/screens/screen.routes.js";

import authRoutes from "./modules/auth/auth.routes.js";
import userRoutes from "./modules/users/user.routes.js";

import theatreRoutes from "./modules/theatres/theatre.routes.js";
import cityRoutes from "./modules/theatres/city.routes.js";

import screenDetailRoutes from "./modules/screens/screenDetail.routes.js";

import seatRoutes from "./modules/seats/seat.routes.js";

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());

// Request body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cookie parsing
app.use(cookieParser());

// Health check
app.get("/health", (req, res) => {
    return res.status(200).json(
        new ApiResponse(
            {
                status: "healthy",
            },
            "Server is running successfully"
        )
    );
});

// Feature routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use(
    "/api/v1/screens",
    screenDetailRoutes
);
app.use("/api/v1/seats", seatRoutes);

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

// Feature routes
// Feature routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1", catalogueRoutes);
app.use("/api/v1/movies", movieRoutes);


app.use("/api/v1/cities", cityRoutes);
app.use("/api/v1/theatres", theatreRoutes);

app.use(
    "/api/v1/theatres/:theatreId/screens",
    screenRoutes
);

// Handle unknown routes
app.use(notFound);

// Global error handler
app.use(errorHandler);

export default app;