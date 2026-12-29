import { z } from "zod";

const createTheatreSchema = z.strictObject({
    name: z
        .string()
        .trim()
        .min(2, "Theatre name is too short")
        .max(150, "Theatre name is too long"),

    address: z
        .string()
        .trim()
        .min(10, "Address is too short")
        .max(500, "Address is too long"),

    postalCode: z
        .string()
        .trim()
        .regex(
            /^[1-9][0-9]{5}$/,
            "Invalid Indian PIN code"
        ),

    cityId: z.uuid("Invalid city ID"),
});

const theatreParamsSchema = z.strictObject({
    theatreId: z.uuid("Invalid theatre ID"),
});

const updateTheatreSchema = createTheatreSchema
    .partial()
    .refine(
        (data) => Object.keys(data).length > 0,
        {
            message: "At least one field must be provided",
        }
    );

const updateTheatreStatusSchema = z.discriminatedUnion(
    "status",
    [
        z.strictObject({
            status: z.literal("APPROVED"),
            updatedAt: z.iso.datetime(),
        }),

        z.strictObject({
            status: z.literal("REJECTED"),

            rejectionReason: z
                .string()
                .trim()
                .min(5, "Rejection reason is too short")
                .max(500),

            updatedAt: z.iso.datetime(),
        }),

        z.strictObject({
            status: z.literal("SUSPENDED"),
            updatedAt: z.iso.datetime(),
        }),
    ]
);

const theatreQuerySchema = z.strictObject({
    page: z.coerce
        .number()
        .int()
        .min(1)
        .max(100000)
        .default(1),

    limit: z.coerce
        .number()
        .int()
        .min(1)
        .max(50)
        .default(10),

    search: z.string()
        .trim()
        .min(1)
        .max(100)
        .optional(),

    city: z.string()
        .trim()
        .toLowerCase()
        .max(150)
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
        .optional(),
});

export {
    createTheatreSchema,
    theatreParamsSchema,
    updateTheatreSchema,
    updateTheatreStatusSchema,
    theatreQuerySchema,
};