import { ApiError } from "../utils/ApiError.utils.js";

const notFound = (req, res, next) => {
    next(
        new ApiError(
            404,
            "Requested route does not exist",
            "ROUTE_NOT_FOUND"
        )
    );
};

export { notFound };