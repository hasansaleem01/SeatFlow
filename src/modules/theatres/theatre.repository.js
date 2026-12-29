import prisma from "../../config/database.js";

const findAllActiveCities = async () => {
    return prisma.city.findMany({
        where: {
            isActive: true,
        },

        select: {
            id: true,
            name: true,
            state: true,
            country: true,
            slug: true,
        },

        orderBy: {
            name: "asc",
        },
    });
};

const findActiveCityById = async (cityId) => {
    return prisma.city.findFirst({
        where: {
            id: cityId,
            isActive: true,
        },

        select: {
            id: true,
            name: true,
        },
    });
};

const createTheatreRecord = async (ownerId, data) => {
    return prisma.theatre.create({
        data: {
            name: data.name,
            address: data.address,
            postalCode: data.postalCode,
            cityId: data.cityId,
            ownerId,
        },

        include: {
            city: {
                select: {
                    id: true,
                    name: true,
                    state: true,
                    slug: true,
                },
            },
        },
    });
};

const findTheatresByOwner = async (ownerId) => {
    return prisma.theatre.findMany({
        where: {
            ownerId,
            deletedAt: null,
        },

        include: {
            city: {
                select: {
                    id: true,
                    name: true,
                    state: true,
                    slug: true,
                },
            },
        },

        orderBy: [
            { createdAt: "desc" },
            { id: "desc" },
        ],
    });
};

const findOwnedTheatre = async (
    theatreId,
    ownerId
) => {
    return prisma.theatre.findFirst({
        where: {
            id: theatreId,
            ownerId,
            deletedAt: null,
        },
    });
};

const updateOwnedTheatre = async (
    theatreId,
    ownerId,
    data
) => {
    return prisma.theatre.updateMany({
        where: {
            id: theatreId,
            ownerId,
            deletedAt: null,

            status: {
                in: [
                    "PENDING",
                    "APPROVED",
                    "REJECTED",
                ],
            },
        },

        data: {
            name: data.name,
            address: data.address,
            postalCode: data.postalCode,
            cityId: data.cityId,

            status: "PENDING",
            rejectionReason: null,
        },
    });
};

const softDeleteOwnedTheatre = async (
    theatreId,
    ownerId
) => {
    return prisma.theatre.updateMany({
        where: {
            id: theatreId,
            ownerId,
            deletedAt: null,

            status: {
                in: [
                    "PENDING",
                    "APPROVED",
                    "REJECTED",
                ],
            },
        },

        data: {
            deletedAt: new Date(),
        },
    });
};

const findPendingTheatres = async () => {
    return prisma.theatre.findMany({
        where: {
            status: "PENDING",
            deletedAt: null,
        },

        include: {
            city: {
                select: {
                    id: true,
                    name: true,
                    state: true,
                },
            },

            owner: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                },
            },
        },

        orderBy: [
            { createdAt: "asc" },
            { id: "asc" },
        ],
    });
};

const findTheatreForReview = async (theatreId) => {
    return prisma.theatre.findFirst({
        where: {
            id: theatreId,
            deletedAt: null,
        },

        select: {
            id: true,
            status: true,
            updatedAt: true,
        },
    });
};

const updateTheatreStatusRecord = async ({
    theatreId,
    currentStatus,
    newStatus,
    rejectionReason,
    expectedUpdatedAt,
}) => {
    return prisma.theatre.updateMany({
        where: {
            id: theatreId,
            status: currentStatus,
            updatedAt: expectedUpdatedAt,
            deletedAt: null,
        },

        data: {
            status: newStatus,

            rejectionReason:
                newStatus === "REJECTED"
                    ? rejectionReason
                    : null,
        },
    });
};

const publicTheatreSelect = {
    id: true,
    name: true,
    address: true,
    postalCode: true,

    city: {
        select: {
            id: true,
            name: true,
            state: true,
            country: true,
            slug: true,
        },
    },
};

const findPublicTheatres = async ({
    where,
    skip,
    take,
}) => {
    return prisma.theatre.findMany({
        where,

        skip,

        take,

        select: publicTheatreSelect,

        orderBy: [
            { name: "asc" },
            { id: "asc" },
        ],
    });
};

const countPublicTheatres = async (where) => {
    return prisma.theatre.count({
        where,
    });
};

const findPublicTheatreById = async (theatreId) => {
    return prisma.theatre.findFirst({
        where: {
            id: theatreId,

            status: "APPROVED",

            deletedAt: null,

            city: {
                isActive: true,
            },
        },

        select: publicTheatreSelect,
    });
};

export {
    findAllActiveCities,
    findActiveCityById,
    createTheatreRecord,
    findTheatresByOwner,
    findOwnedTheatre,
    updateOwnedTheatre,
    softDeleteOwnedTheatre,
    findPendingTheatres,
    findTheatreForReview,
    updateTheatreStatusRecord,
    findPublicTheatres,
    countPublicTheatres,
    findPublicTheatreById,
};