import prisma from "../../config/database.js";

const userProfileSelect = {
    id: true,
    fullName: true,
    email: true,
    role: true,
    emailVerifiedAt: true,
    createdAt: true,
    updatedAt: true,
};

const findUserById = async (userId) => {
    return prisma.user.findUnique({
        where: {
            id: userId,
        },
        select: userProfileSelect,
    });
};

const updateUserProfile = async (userId, fullName) => {
    return prisma.user.update({
        where: {
            id: userId,
        },
        data: {
            fullName,
        },
        select: userProfileSelect,
    });
};

const findUserPasswordById = async (userId) => {
    return prisma.user.findUnique({
        where: {
            id: userId,
        },
        select: {
            id: true,
            passwordHash: true,
        },
    });
};

const updateUserPassword = async (
    userId,
    currentPasswordHash,
    newPasswordHash,
    db = prisma
) => {
    return db.user.updateMany({
        where: {
            id: userId,
            passwordHash: currentPasswordHash,
            isActive: true,
        },

        data: {
            passwordHash: newPasswordHash,
        },
    });
};

export {
    findUserById,
    updateUserProfile,
    findUserPasswordById,
    updateUserPassword,
};