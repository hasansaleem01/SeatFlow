import { z } from "zod";

import { SeatCategory } from "@prisma/client";

const seatParamsSchema = z.strictObject({
    seatId: z.uuid("Invalid seat ID"),
});

const updateSeatSchema = z.strictObject({
    category: z.enum(SeatCategory).optional(),

    isActive: z.boolean().optional(),
}).refine(
    (data) => Object.keys(data).length > 0,
    {
        message: "At least one field must be provided",
    }
);

export {
    seatParamsSchema,
    updateSeatSchema,
};