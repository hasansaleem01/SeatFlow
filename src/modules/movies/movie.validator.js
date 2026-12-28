import { z } from "zod";

const uniqueUuidArray = z
    .array(z.uuid("Invalid UUID"))
    .min(1, "At least one ID is required")
    .max(20, "Maximum 20 IDs allowed")
    .transform((ids) =>
        ids.map((id) => id.toLowerCase())
    )
    .refine(
        (ids) => new Set(ids).size === ids.length,
        {
            message: "Duplicate IDs are not allowed",
        }
    );

const createMovieSchema = z.strictObject({
    title: z
        .string()
        .trim()
        .min(1, "Movie title is required")
        .max(200, "Title is too long"),

    description: z
        .string()
        .trim()
        .min(10, "Description is too short")
        .max(5000, "Description is too long"),

    durationMinutes: z
        .number()
        .int()
        .positive()
        .max(1440),

    releaseDate: z.iso.date(),

    certification: z
        .string()
        .trim()
        .min(1)
        .max(20)
        .optional(),

    posterUrl: z.httpUrl().optional(),

    trailerUrl: z.httpUrl().optional(),

    genreIds: uniqueUuidArray,

    languageIds: uniqueUuidArray,
});

export {
    createMovieSchema,
};