import { ApiError } from "../utils/ApiError.utils.js";

const validate = (schema, source = "body") => {
    return (req, res, next) => {
        const result = schema.safeParse(req[source]);

        if (!result.success) {
            const errors = result.error.issues.map(
                (issue) => ({
                    field: issue.path.join("."),
                    message: issue.message,
                })
            );

            return next(
                new ApiError(
                    400,
                    "Validation failed",
                    "VALIDATION_ERROR",
                    errors
                )
            );
        }

        if (source === "body") {
            req.validatedBody = result.data;
        }

        if (source === "params") {
            req.validatedParams = result.data;
        }

        if (source === "query") {
            req.validatedQuery = result.data;
        }

        next();
    };
};

export { validate };
