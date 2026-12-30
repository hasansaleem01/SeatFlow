import prisma from "../../config/database.js";

const findAndLockTheatre = async (
    tx,
    theatreId,
    ownerId
) => {
    const theatres = await tx.$queryRaw`
        SELECT id, status
        FROM theatres
        WHERE id = ${theatreId}::uuid
        AND owner_id = ${ownerId}::uuid
        AND deleted_at IS NULL
        FOR SHARE
    `;

    return theatres[0] ?? null;
};

const createScreenRecord = async (
    tx,
    theatreId,
    data
) => {
    return tx.screen.create({
        data: {
            theatreId,
            name: data.name,
            rows: data.rows,
            seatsPerRow: data.seatsPerRow,
        },
    });
};

const createSeatRecords = async (
    tx,
    screenId,
    seats
) => {
    return tx.seat.createMany({
        data: seats.map((seat) => ({
            screenId,
            rowLabel: seat.rowLabel,
            seatNumber: seat.seatNumber,
            category: seat.category,
        })),
    });
};

const findScreensByTheatre = async (
    theatreId,
    ownerId
) => {
    return prisma.theatre.findFirst({
        where: {
            id: theatreId,
            ownerId,
            deletedAt: null,
        },

        select: {
            id: true,
            name: true,
            status: true,

            screens: {
                where: {
                    deletedAt: null,
                },

                select: {
                    id: true,
                    name: true,
                    rows: true,
                    seatsPerRow: true,
                    isActive: true,
                    createdAt: true,

                    _count: {
                        select: {
                            seats: {
                                where: {
                                    isActive: true,
                                },
                            },
                        },
                    },
                },

                orderBy: [
                    { name: "asc" },
                    { id: "asc" },
                ],
            },
        },
    });
};

const findOwnedScreen = async (
    screenId,
    ownerId
) => {
    return prisma.screen.findFirst({
        where: {
            id: screenId,
            deletedAt: null,

            theatre: {
                ownerId,
                deletedAt: null,
            },
        },

        include: {
            theatre: {
                select: {
                    id: true,
                    name: true,
                    status: true,
                },
            },

            _count: {
                select: {
                    seats: {
                        where: {
                            isActive: true,
                        },
                    },
                },
            },
        },
    });
};

const findScreenWithSeats = async (
    screenId,
    ownerId
) => {
    return prisma.screen.findFirst({
        where: {
            id: screenId,
            deletedAt: null,

            theatre: {
                ownerId,
                deletedAt: null,
            },
        },

        select: {
            id: true,
            name: true,
            rows: true,
            seatsPerRow: true,
            isActive: true,

            seats: {
                select: {
                    id: true,
                    rowLabel: true,
                    seatNumber: true,
                    category: true,
                    isActive: true,
                },

                orderBy: [
                    { rowLabel: "asc" },
                    { seatNumber: "asc" },
                ],
            },
        },
    });
};

const lockOwnedScreen = async (
    tx,
    screenId,
    ownerId
) => {
    const screens = await tx.$queryRaw`
        SELECT
            sc.id,
            t.status
        FROM screens sc
        JOIN theatres t
            ON sc.theatre_id = t.id
        WHERE sc.id = ${screenId}::uuid
        AND t.owner_id = ${ownerId}::uuid
        AND sc.deleted_at IS NULL
        AND t.deleted_at IS NULL
        FOR UPDATE OF sc
        FOR SHARE OF t
    `;

    return screens[0] ?? null;
};

const updateScreenRecord = async (
    tx,
    screenId,
    data
) => {
    return tx.screen.update({
        where: {
            id: screenId,
        },

        data: {
            name: data.name,
            isActive: data.isActive,
        },
    });
};

const softDeleteScreenRecord = async (
    tx,
    screenId
) => {
    return tx.screen.update({
        where: {
            id: screenId,
        },

        data: {
            deletedAt: new Date(),
            isActive: false,
        },
    });
};



export {
    findAndLockTheatre,
    createScreenRecord,
    createSeatRecords,
    findScreensByTheatre,
    findOwnedScreen,
    findScreenWithSeats,
    lockOwnedScreen,
    updateScreenRecord,
    softDeleteScreenRecord,
};