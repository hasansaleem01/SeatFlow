import prisma from "../../config/database.js";

import { ApiError } from "../../utils/ApiError.utils.js";

import {
    hashPassword,
    verifyPassword,
} from "../../utils/password.utils.js";

import {
    findUserById,
    updateUserProfile,
    findUserPasswordById,
    updateUserPassword,
} from "./user.repository.js";

import {
    revokeAllSessions,
} from "../auth/session.service.js";

const getMyProfile = async (userId) => {
    const user = await findUserById(userId);

    if (!user) {
        throw new ApiError(
            404,
            "User not found",
            "USER_NOT_FOUND"
        );
    }

    return user;
};

const updateMyProfile = async (userId, data) => {
    const { fullName } = data;

    const updatedUser = await updateUserProfile(
        userId,
        fullName
    );

    return updatedUser;
};

const changeMyPassword = async (userId, data) => {
    const { currentPassword, newPassword } = data;

    const user = await findUserPasswordById(userId);

    if (!user) {
        throw new ApiError(
            404,
            "User not found",
            "USER_NOT_FOUND"
        );
    }

    const isPasswordCorrect = await verifyPassword(
        user.passwordHash,
        currentPassword
    );

    if (!isPasswordCorrect) {
        throw new ApiError(
            400,
            "Current password is incorrect",
            "INCORRECT_PASSWORD"
        );
    }

    if (currentPassword === newPassword) {
        throw new ApiError(
            400,
            "New password must be different from current password",
            "SAME_PASSWORD"
        );
    }

    const newPasswordHash = await hashPassword(
        newPassword
    );

    await prisma.$transaction(async (tx) => {
        const result = await updateUserPassword(
            userId,
            user.passwordHash,
            newPasswordHash,
            tx
        );

        if (result.count !== 1) {
            throw new ApiError(
                409,
                "Account details changed. Please log in again",
                "PASSWORD_CHANGE_CONFLICT"
            );
        }

        await revokeAllSessions(userId, tx);
    });
};

export {
    getMyProfile,
    updateMyProfile,
    changeMyPassword,
};