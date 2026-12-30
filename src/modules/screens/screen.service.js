import prisma from "../../config/database.js";

import {
    Prisma,
    TheatreStatus,
} from "@prisma/client";

import {
    ApiError,
} from "../../utils/ApiError.utils.js";

import {
    generateSeats,
} from "../../utils/seatGenerator.utils.js";

import {
    findAndLockTheatre,
    createScreenRecord,
    createSeatRecords,
    findScreensByTheatre,
    findOwnedScreen,
    findScreenWithSeats,
    lockOwnedScreen,
    updateScreenRecord,
    softDeleteScreenRecord,
} from "./screen.repository.js";

import {
    buildSeatLayout,
} from "../../utils/seatLayout.utils.js";

const handleScreenNameConflict = (error) => {
    if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
    ) {
        throw new ApiError(
            409,
            "A screen with this name already exists",
            "SCREEN_ALREADY_EXISTS"
        );
    }

    throw error;
};

const createScreen = async (
    theatreId,
    ownerId,
    data
) => {
    const seats = generateSeats({
        rows: data.rows,
        seatsPerRow: data.seatsPerRow,
        rowCategories: data.rowCategories,
    });

    return prisma.$transaction(async (tx) => {
        const theatre = await findAndLockTheatre(
            tx,
            theatreId,
            ownerId
        );

        if (!theatre) {
            throw new ApiError(
                404,
                "Theatre not found",
                "THEATRE_NOT_FOUND"
            );
        }

        if (theatre.status !== TheatreStatus.APPROVED) {
            throw new ApiError(
                403,
                "Only approved theatres can create screens",
                "THEATRE_NOT_APPROVED"
            );
        }

        const screen = await createScreenRecord(
            tx,
            theatreId,
            data
        ).catch(handleScreenNameConflict);

        const result = await createSeatRecords(
            tx,
            screen.id,
            seats
        );

        if (result.count !== seats.length) {
            throw new ApiError(
                500,
                "Unable to create complete seat layout",
                "SEAT_GENERATION_FAILED"
            );
        }

        return {
            ...screen,
            capacity: result.count,
        };
    });
};

const getTheatreScreens = async (
    theatreId,
    ownerId
) => {
    const theatre = await findScreensByTheatre(
        theatreId,
        ownerId
    );

    if (!theatre) {
        throw new ApiError(
            404,
            "Theatre not found",
            "THEATRE_NOT_FOUND"
        );
    }

    const screens = theatre.screens.map(
        (screen) => {
            const { _count, ...screenData } = screen;

            const capacity =
                screen.rows * screen.seatsPerRow;

            return {
                ...screenData,

                capacity,

                activeSeats: _count.seats,

                inactiveSeats:
                    capacity - _count.seats,
            };
        }
    );

    return {
        theatreId: theatre.id,

        theatreName: theatre.name,

        theatreStatus: theatre.status,

        totalScreens: screens.length,

        totalCapacity: screens.reduce(
            (total, screen) =>
                total + screen.capacity,
            0
        ),

        screens,
    };
};

const getScreenById = async (
    screenId,
    ownerId
) => {
    const screen = await findOwnedScreen(
        screenId,
        ownerId
    );

    if (!screen) {
        throw new ApiError(
            404,
            "Screen not found",
            "SCREEN_NOT_FOUND"
        );
    }

    const { _count, ...screenData } = screen;

    const capacity =
        screen.rows * screen.seatsPerRow;

    return {
        ...screenData,
        capacity,
        activeSeats: _count.seats,
        inactiveSeats: capacity - _count.seats,
    };
};

const getScreenSeatLayout = async (
    screenId,
    ownerId
) => {
    const screen = await findScreenWithSeats(
        screenId,
        ownerId
    );

    if (!screen) {
        throw new ApiError(
            404,
            "Screen not found",
            "SCREEN_NOT_FOUND"
        );
    }

    const layout = buildSeatLayout(screen.seats);

    const activeSeats = screen.seats.filter(
        (seat) => seat.isActive
    ).length;

    return {
        screenId: screen.id,
        screenName: screen.name,
        isActive: screen.isActive,
        rows: screen.rows,
        seatsPerRow: screen.seatsPerRow,
        totalSeats: screen.seats.length,
        activeSeats,
        inactiveSeats:
            screen.seats.length - activeSeats,
        layout,
    };
};

const verifyScreenManagementAccess = async (
    tx,
    screenId,
    ownerId
) => {
    const screen = await lockOwnedScreen(
        tx,
        screenId,
        ownerId
    );

    if (!screen) {
        throw new ApiError(
            404,
            "Screen not found",
            "SCREEN_NOT_FOUND"
        );
    }

    if (screen.status !== TheatreStatus.APPROVED) {
        throw new ApiError(
            403,
            "Theatre must be approved",
            "THEATRE_NOT_APPROVED"
        );
    }

    return screen;
};

const updateScreen = async (
    screenId,
    ownerId,
    data
) => {
    return prisma.$transaction(async (tx) => {
        await verifyScreenManagementAccess(
            tx,
            screenId,
            ownerId
        );

        return updateScreenRecord(
            tx,
            screenId,
            data
        ).catch(handleScreenNameConflict);
    });
};

const deleteScreen = async (
    screenId,
    ownerId
) => {
    return prisma.$transaction(async (tx) => {
        await verifyScreenManagementAccess(
            tx,
            screenId,
            ownerId
        );

        await softDeleteScreenRecord(
            tx,
            screenId
        );
    });
};

export {
    createScreen,
    getTheatreScreens,
    getScreenById,
    getScreenSeatLayout,
    updateScreen,
    deleteScreen,
    verifyScreenManagementAccess,
};
