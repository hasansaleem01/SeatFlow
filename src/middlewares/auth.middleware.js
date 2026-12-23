import prisma from "../config/database.js";

import { ApiError } from "../utils/ApiError.utils.js";

import { verifyAccessToken } from "../utils/token.utils.js";

const authenticate = async (req, res, next) => {
    const authorization = req.get("Authorization");

    if (!authorization) {
        throw new ApiError(
            401,
            "Authentication required",
            "TOKEN_MISSING"
        );
    }

    const match = authorization.match(
        /^Bearer +([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/i
    );

    if (!match) {
        throw new ApiError(
            401,
            "Expected Authorization: Bearer <accessToken> using data.accessToken from login",
            "INVALID_TOKEN"
        );
    }

    let decoded;

    try {
        decoded = verifyAccessToken(match[1]);
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            throw new ApiError(
                401,
                "Access token expired",
                "TOKEN_EXPIRED"
            );
        }

        throw new ApiError(
            401,
            "Invalid access token",
            "INVALID_TOKEN"
        );
    }

    const user = await prisma.user.findUnique({
        where: {
            id: decoded.sub,
        },

        select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
            isActive: true,
        },
    });

    if (!user || !user.isActive) {
        throw new ApiError(
            401,
            "Authentication required",
            "INVALID_SESSION"
        );
    }

    req.user = user;

    next();
};

export { authenticate };
