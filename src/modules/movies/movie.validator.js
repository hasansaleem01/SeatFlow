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

const movieIdSchema = z.uuid("Invalid movie ID");

const movieParamsSchema = z.strictObject({
    movieId: movieIdSchema,
});

const updateMovieSchema = createMovieSchema
    .partial()
    .refine(
        (data) => Object.keys(data).length > 0,
        {
            message: "At least one field must be provided",
        }
    );

    const movieQuerySchema = z.strictObject({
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

    search: z
        .string()
        .trim()
        .min(1)
        .max(100)
        .optional(),

    genre: z
        .string()
        .trim()
        .toLowerCase()
        .max(60)
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
        .optional(),

    language: z
        .string()
        .trim()
        .toLowerCase()
        .min(2)
        .max(10)
        .optional(),

    year: z.coerce
        .number()
        .int()
        .min(1888)
        .max(2100)
        .optional(),

    sortBy: z.enum([
        "title",
        "releaseDate",
        "durationMinutes",
        "createdAt",
    ]).default("releaseDate"),

    order: z.enum([
        "asc",
        "desc",
    ]).default("desc"),
});
export {
    createMovieSchema,
    updateMovieSchema,
    movieIdSchema,
    movieParamsSchema,
    movieQuerySchema,
};
