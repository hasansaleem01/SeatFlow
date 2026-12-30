import prisma from "../../config/database.js";

import {
    ApiError,
} from "../../utils/ApiError.utils.js";

import {
    verifyScreenManagementAccess,
} from "../screens/screen.service.js";

import {
    findOwnedSeat,
    updateSeatRecord,
} from "./seat.repository.js";

const updateSeat = async (
    seatId,
    ownerId,
    data
) => {
    return prisma.$transaction(async (tx) => {
        const seat = await findOwnedSeat(
            tx,
            seatId,
            ownerId
        );

        if (!seat) {
            throw new ApiError(
                404,
                "Seat not found",
                "SEAT_NOT_FOUND"
            );
        }

        await verifyScreenManagementAccess(
            tx,
            seat.screenId,
            ownerId
        );

        return updateSeatRecord(
            tx,
            seatId,
            seat.screenId,
            data
        );
    });
};

export { updateSeat };