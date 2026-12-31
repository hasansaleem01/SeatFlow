import { z } from "zod";

const ticketPriceSchema = z
    .string()
    .regex(
        /^(?:0|[1-9]\d{0,7})(?:\.\d{1,2})?$/,
        "Invalid ticket price format"
    )
    .refine(
        (price) => !/^0(?:\.0{1,2})?$/.test(price),
        "Ticket price must be greater than zero"
    );

const showPricesSchema = z.strictObject({
    STANDARD: ticketPriceSchema,

    PREMIUM: ticketPriceSchema,

    RECLINER: ticketPriceSchema,
});

const createShowSchema = z.strictObject({
    movieId: z.uuid("Invalid movie ID"),

    screenId: z.uuid("Invalid screen ID"),

    languageId: z.uuid("Invalid language ID"),

    startsAt: z
        .iso.datetime({
            offset: true,
        })
        .refine(
            (value) => Date.parse(value) > Date.now(),
            "Show must start in the future"
        ),

    bufferMinutes: z
        .number()
        .int()
        .min(0, "Buffer cannot be negative")
        .max(120, "Buffer cannot exceed 120 minutes")
        .default(15),

    prices: showPricesSchema,
});

export {
    ticketPriceSchema,
    showPricesSchema,
    createShowSchema,
};