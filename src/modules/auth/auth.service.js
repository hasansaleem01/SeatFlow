import { Prisma } from "@prisma/client";

import prisma from "../../config/database.js";

import { ApiError } from "../../utils/ApiError.utils.js";

import { hashPassword } from "../../utils/password.utils.js";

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

export { registerUser };