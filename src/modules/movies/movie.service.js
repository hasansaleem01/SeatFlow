import { Prisma } from "@prisma/client";

import {
    ApiError,
} from "../../utils/ApiError.utils.js";

import {
    findAllGenres,
    findAllLanguages,
    countGenresByIds,
    countLanguagesByIds,
    createMovieRecord,
    findMovieById,
    updateMovieRecord,
    softDeleteMovieRecord,
    findMovies,
    countMovies,
} from "./movie.repository.js"; 

const formatMovie = (movie) => {
    return {
        ...movie,

        genres: movie.genres.map(
            (item) => item.genre
        ),

        languages: movie.languages.map(
            (item) => item.language
        ),
    };
};

const validateMovieRelations = async (
    genreIds,
    languageIds
) => {
    const [genreCount, languageCount] =
        await Promise.all([
            genreIds !== undefined
                ? countGenresByIds(genreIds)
                : null,

            languageIds !== undefined
                ? countLanguagesByIds(languageIds)
                : null,
        ]);

    if (
        genreIds !== undefined &&
        genreCount !== genreIds.length
    ) {
        throw new ApiError(
            400,
            "One or more genres do not exist",
            "INVALID_GENRES"
        );
    }

    if (
        languageIds !== undefined &&
        languageCount !== languageIds.length
    ) {
        throw new ApiError(
            400,
            "One or more languages do not exist",
            "INVALID_LANGUAGES"
        );
    }
};

const getAllGenres = async () => {
    return findAllGenres();
};

const getAllLanguages = async () => {
    return findAllLanguages();
};

const createMovie = async (data) => {
    await validateMovieRelations(
        data.genreIds,
        data.languageIds
    );

    const movie = await createMovieRecord(data);

    return formatMovie(movie);
};

const getMovieById = async (movieId) => {
    const movie = await findMovieById(movieId);

    if (!movie) {
        throw new ApiError(
            404,
            "Movie not found",
            "MOVIE_NOT_FOUND"
        );
    }

    return formatMovie(movie);
};

const updateMovie = async (movieId, data) => {
    await validateMovieRelations(
        data.genreIds,
        data.languageIds
    );

    try {
        const movie = await updateMovieRecord(
            movieId,
            data
        );

        return formatMovie(movie);
    } catch (error) {
        if (
            error instanceof
                Prisma.PrismaClientKnownRequestError &&
            error.code === "P2025"
        ) {
            const movie = await findMovieById(movieId);

            if (!movie) {
                throw new ApiError(
                    404,
                    "Movie not found",
                    "MOVIE_NOT_FOUND"
                );
            }

            throw new ApiError(
                409,
                "Movie relationships changed. Please retry",
                "MOVIE_RELATION_CONFLICT"
            );
        }

        throw error;
    }
};

const deleteMovie = async (movieId) => {
    const result = await softDeleteMovieRecord(
        movieId
    );

    if (result.count === 0) {
        throw new ApiError(
            404,
            "Movie not found",
            "MOVIE_NOT_FOUND"
        );
    }
};

const buildMovieFilters = ({
    search,
    genre,
    language,
    year,
}) => {
    const where = {
        deletedAt: null,
    };

    if (search) {
        const escapedSearch = search.replace(
            /[\\%_]/g,
            "\\$&"
        );

        where.title = {
            contains: escapedSearch,
            mode: "insensitive",
        };
    }

    if (genre) {
        where.genres = {
            some: {
                genre: {
                    slug: genre,
                },
            },
        };
    }

    if (language) {
        where.languages = {
            some: {
                language: {
                    code: language,
                },
            },
        };
    }

    if (year) {
        where.releaseDate = {
            gte: new Date(
                Date.UTC(year, 0, 1)
            ),

            lt: new Date(
                Date.UTC(year + 1, 0, 1)
            ),
        };
    }

    return where;
};

const getMovies = async (query) => {
    const {
        page,
        limit,
        sortBy,
        order,
    } = query;

    const where = buildMovieFilters(query);

    const skip = (page - 1) * limit;

    const orderBy = [
        {
            [sortBy]: order,
        },
        {
            id: order,
        },
    ];

    const [movies, totalMovies] = await Promise.all([
        findMovies({
            where,
            skip,
            take: limit,
            orderBy,
        }),

        countMovies(where),
    ]);

    const totalPages = Math.ceil(
        totalMovies / limit
    );

    return {
        movies: movies.map(formatMovie),

        pagination: {
            currentPage: page,
            pageSize: limit,
            totalMovies,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage:
                page > 1 && totalPages > 0,
        },
    };
};

export {
    getAllGenres,
    getAllLanguages,
    createMovie,
    getMovieById,
    updateMovie,
    deleteMovie,
    getMovies,
};