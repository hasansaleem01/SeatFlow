class ApiError extends Error {
    constructor(
        statusCode,
        message,
        code = "API_ERROR",
        errors = []
    ) {
        super(message);

        this.name = "ApiError";
        this.statusCode = statusCode;
        this.code = code;
        this.errors = errors;

        Error.captureStackTrace(this, this.constructor);
    }
}

export { ApiError };