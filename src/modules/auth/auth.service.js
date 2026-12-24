import { Prisma } from "@prisma/client";

import prisma from "../../config/database.js";

import { ApiError } from "../../utils/ApiError.utils.js";

import { hashPassword,verifyPassword } from "../../utils/password.utils.js";

import { generateAccessToken } from "../../utils/token.utils.js";

import { createSession } from "./session.service.js";

const registerUser = async ({ fullName, email, password }) => {
    const passwordHash = await hashPassword(password);

    try {
        const user = await prisma.user.create({
            data: {
                fullName,
                email,
                passwordHash,
            },

            select: {
                id: true,
                fullName: true,
                email: true,
                role: true,
                createdAt: true,
            },
        });

        return user;

    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            throw new ApiError(
                409,
                "Email already registered",
                "EMAIL_ALREADY_EXISTS"
            );
        }

        throw error;
    }
};

const dummyPasswordHash = hashPassword(
    "SeatFlow-placeholder-for-login-timing"
);

const loginUser = async (
    { email, password },
    userAgent
) => {
    const user = await prisma.user.findUnique({
        where: {
            email,
        },

        select: {
            id: true,
            fullName: true,
            email: true,
            passwordHash: true,
            role: true,
            isActive: true,
        },
    });

    const storedHash =
        user?.passwordHash ?? await dummyPasswordHash;

    const isPasswordValid = await verifyPassword(
        storedHash,
        password
    );

    if (!user || !isPasswordValid || !user.isActive) {
        throw new ApiError(
            401,
            "Invalid email or password",
            "INVALID_CREDENTIALS"
        );
    }

    const session = await createSession(
        user.id,
        userAgent
    );

    const accessToken = generateAccessToken(
        user.id,
        session.sessionId
    );

    return {
        user: {
            id: user.id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
        },

        accessToken,
        refreshToken: session.refreshToken,
        expiresAt: session.expiresAt,
    };
};

export { registerUser, loginUser };