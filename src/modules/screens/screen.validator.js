import { z } from "zod";

import { SeatCategory } from "@prisma/client";

const createScreenSchema = z.strictObject({
    name: z
        .string()
        .trim()
        .min(1, "Screen name is required")
        .max(100, "Screen name is too long"),

    rows: z
        .number()
        .int()
        .min(1)
        .max(26),

    seatsPerRow: z
        .number()
        .int()
        .min(1)
        .max(50),

    rowCategories: z
        .record(
            z.string().regex(/^[A-Z]$/),
            z.enum(SeatCategory)
        )
        .default({}),
}).superRefine((data, ctx) => {
    for (const row of Object.keys(data.rowCategories)) {
        const rowIndex = row.charCodeAt(0) - 65;

        if (rowIndex >= data.rows) {
            ctx.addIssue({
                code: "custom",
                path: ["rowCategories", row],
                message: `Row ${row} does not exist`,
            });
        }
    }
});

const screenParamsSchema = z.strictObject({
    screenId: z.uuid("Invalid screen ID"),
});

export {
    createScreenSchema,
    screenParamsSchema,
};