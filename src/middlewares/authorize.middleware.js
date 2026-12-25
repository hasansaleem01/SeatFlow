import { ApiError } from "../utils/ApiError.utils.js";

import { Role } from "@prisma/client";

const authorize = (...allowedRoles) => {
    const validRoles = Object.values(Role);

    if (
        allowedRoles.length === 0 ||
        !allowedRoles.every((role) => validRoles.includes(role))
    ) {
        throw new Error("Invalid role configuration");
    }

    return (req, res, next) => {
        if (!req.user) {
            throw new ApiError(
                401,
                "Authentication required",
                "UNAUTHENTICATED"
            );
        }

        if (!allowedRoles.includes(req.user.role)) {
            throw new ApiError(
                403,
                "You do not have permission to perform this action",
                "FORBIDDEN"
            );
        }

        next();
    };
};

export { authorize };