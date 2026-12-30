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
} from "./screen.repository.js";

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

        let screen;

        try {
            screen = await createScreenRecord(
                tx,
                theatreId,
                data
            );
        } catch (error) {
            if (
                error instanceof
                    Prisma.PrismaClientKnownRequestError &&
                error.code === "P2002"
            ) {
                throw new ApiError(
                    409,
                    "A screen with this name already exists",
                    "SCREEN_ALREADY_EXISTS"
                );
            }

            throw error;
        }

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

export { createScreen };