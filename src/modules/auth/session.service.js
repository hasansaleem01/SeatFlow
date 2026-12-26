import prisma from "../../config/database.js";

import { ApiError } from "../../utils/ApiError.utils.js";

import {
    generateRefreshToken,
    generateAccessToken,
    hashRefreshToken,
} from "../../utils/token.utils.js";

const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;

const createSession = async (userId, userAgent) => {
    const refreshToken = generateRefreshToken();

    const tokenHash = hashRefreshToken(refreshToken);

    const expiresAt = new Date(
        Date.now() + SESSION_DURATION
    );

    const session = await prisma.session.create({
        data: {
            userId,

            userAgent,

            expiresAt,

            refreshTokens: {
                create: {
                    tokenHash,
                },
            },
        },
    });

    return {
        sessionId: session.id,
        refreshToken,
        expiresAt,
    };
};

const revokeSession = async (sessionId, userId) => {
    return prisma.session.updateMany({
        where: {
            id: sessionId,
            userId,
            revokedAt: null,
        },

        data: {
            revokedAt: new Date(),
        },
    });
};

const revokeAllSessions = async (userId, db = prisma) => {
    return db.session.updateMany({
        where: {
            userId,
            revokedAt: null,
        },

        data: {
            revokedAt: new Date(),
        },
    });
};

const rotateRefreshToken = async (rawToken) => {
    if (
        typeof rawToken !== "string" ||
        !/^[a-f0-9]{64}$/.test(rawToken)
    ) {
        throw new ApiError(
            401,
            "Invalid refresh token",
            "INVALID_REFRESH_TOKEN"
        );
    }

    const tokenHash = hashRefreshToken(rawToken);

    const result = await prisma.$transaction(async (tx) => {
        const token = await tx.refreshToken.findUnique({
            where: {
                tokenHash,
            },

            include: {
                session: {
                    include: {
                        user: {
                            select: {
                                isActive: true,
                            },
                        },
                    },
                },
            },
        });

        const now = new Date();

        if (
            !token ||
            token.session.revokedAt ||
            token.session.expiresAt <= now ||
            !token.session.user.isActive
        ) {
            return { invalid: true };
        }

        const consumed = await tx.refreshToken.updateMany({
            where: {
                id: token.id,
                usedAt: null,
            },

            data: {
                usedAt: now,
            },
        });

        if (consumed.count !== 1) {
            await tx.session.updateMany({
                where: {
                    id: token.sessionId,
                    revokedAt: null,
                },

                data: {
                    revokedAt: now,
                },
            });

            return { reused: true };
        }

        const newRefreshToken = generateRefreshToken();

        const newTokenHash = hashRefreshToken(
            newRefreshToken
        );

        await tx.refreshToken.create({
            data: {
                sessionId: token.sessionId,
                tokenHash: newTokenHash,
            },
        });

        const accessToken = generateAccessToken(
            token.session.userId,
            token.sessionId
        );

        return {
            accessToken,
            refreshToken: newRefreshToken,
            expiresAt: token.session.expiresAt,
        };
    });

    if (result.invalid || result.reused) {
        throw new ApiError(
            401,
            "Session expired or invalid. Please log in again",
            "INVALID_REFRESH_TOKEN"
        );
    }

    return result;
};

export {
    createSession,
    
    rotateRefreshToken,
    revokeSession,
    revokeAllSessions,
};
