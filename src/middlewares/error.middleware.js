import { ApiError } from "../utils/ApiError.utils.js";

const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    if (err instanceof ApiError) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
            code: err.code,
            errors: err.errors
        });
    }

    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON request body",
            code: "INVALID_JSON",
            errors: []
        });
    }

    if (err.type === "entity.too.large") {
        return res.status(413).json({
            success: false,
            message: "Request body is too large",
            code: "PAYLOAD_TOO_LARGE",
            errors: []
        });
    }

    console.error("Unexpected error:", err);

    return res.status(500).json({
        success: false,
        message: "Internal server error",
        code: "INTERNAL_SERVER_ERROR",
        errors: []
    });
};

export { errorHandler };