import prisma from "../config/database.js";

import { ApiError } from "../utils/ApiError.utils.js";

import {
    verifyAccessToken,
} from "../utils/token.utils.js";

import {
    rotateRefreshToken,
    revokeSession,
    revokeAllSessions,
} from "../modules/auth/session.service.js";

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
        /^Bearer\s+([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/i
    );

    if (!match) {
        throw new ApiError(
            401,
            "Use the data.accessToken value from login as Bearer <accessToken>",
            "INVALID_TOKEN"
        );
    }

    const token = match[1];

    let decoded;

    try {
        decoded = verifyAccessToken(token);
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

    const session = await prisma.session.findFirst({
        where: {
            id: decoded.sid,

            userId: decoded.sub,

            revokedAt: null,

            expiresAt: {
                gt: new Date(),
            },

            user: {
                isActive: true,
            },
        },

        select: {
            id: true,

            user: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    role: true,
                    isActive: true,
                },
            },
        },
    });

    if (!session) {
        throw new ApiError(
            401,
            "Session is no longer active",
            "INVALID_SESSION"
        );
    }

    req.user = session.user;

    req.sessionId = session.id;

    next();
};

export {
    authenticate,
    rotateRefreshToken,
    revokeSession,
    revokeAllSessions,
};
