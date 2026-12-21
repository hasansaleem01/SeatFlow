import { ApiError } from "../utils/ApiError.utils.js";

const validate = (schema) => {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);

        if (!result.success) {
            const errors = result.error.issues.map((issue) => ({
                field: issue.path.join(".") || "body",
                message: issue.message,
            }));

            return next(
                new ApiError(
                    400,
                    "Validation failed",
                    "VALIDATION_ERROR",
                    errors
                )
            );
        }

        req.validatedBody = result.data;

        next();
    };
};

export { validate };