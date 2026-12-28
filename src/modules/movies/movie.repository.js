import prisma from "../../config/database.js";

const movieInclude = {
    genres: {
        include: {
            genre: true,
        },
    },

    languages: {
        include: {
            language: true,
        },
    },
};

const findAllGenres = async () => {
    return prisma.genre.findMany({
        select: {
            id: true,
            name: true,
            slug: true,
        },

        orderBy: {
            name: "asc",
        },
    });
};

const findAllLanguages = async () => {
    return prisma.language.findMany({
        select: {
            id: true,
            name: true,
            code: true,
        },

        orderBy: {
            name: "asc",
        },
    });
};

const countGenresByIds = async (genreIds) => {
    return prisma.genre.count({
        where: {
            id: {
                in: genreIds,
            },
        },
    });
};

const countLanguagesByIds = async (languageIds) => {
    return prisma.language.count({
        where: {
            id: {
                in: languageIds,
            },
        },
    });
};

const createMovieRecord = async (data) => {
    const {
        genreIds,
        languageIds,
        releaseDate,
        ...movieData
    } = data;

    return prisma.movie.create({
        data: {
            ...movieData,

            releaseDate: new Date(
                `${releaseDate}T00:00:00.000Z`
            ),

            genres: {
                create: genreIds.map((genreId) => ({
                    genre: {
                        connect: {
                            id: genreId,
                        },
                    },
                })),
            },

            languages: {
                create: languageIds.map((languageId) => ({
                    language: {
                        connect: {
                            id: languageId,
                        },
                    },
                })),
            },
        },

        include: {
            genres: {
                include: {
                    genre: true,
                },
            },

            languages: {
                include: {
                    language: true,
                },
            },
        },
    });
};

const findMovieById = async (movieId) => {
    return prisma.movie.findFirst({
        where: {
            id: movieId,
            deletedAt: null,
        },

        include: movieInclude,
    });
};
const updateMovieRecord = async (movieId, data) => {
    const {
        genreIds,
        languageIds,
        releaseDate,
        ...movieData
    } = data;

    return prisma.movie.update({
        where: {
            id: movieId,
            deletedAt: null,
        },

        data: {
            ...movieData,

            ...(releaseDate !== undefined && {
                releaseDate: new Date(
                    `${releaseDate}T00:00:00.000Z`
                ),
            }),

            ...(genreIds !== undefined && {
                genres: {
                    deleteMany: {},

                    create: genreIds.map((genreId) => ({
                        genre: {
                            connect: {
                                id: genreId,
                            },
                        },
                    })),
                },
            }),

            ...(languageIds !== undefined && {
                languages: {
                    deleteMany: {},

                    create: languageIds.map(
                        (languageId) => ({
                            language: {
                                connect: {
                                    id: languageId,
                                },
                            },
                        })
                    ),
                },
            }),
        },

        include: movieInclude,
    });
};
const softDeleteMovieRecord = async (movieId) => {
    return prisma.movie.updateMany({
        where: {
            id: movieId,
            deletedAt: null,
        },

        data: {
            deletedAt: new Date(),
        },
    });
};

const findMovies = async ({
    where,
    skip,
    take,
    orderBy,
}) => {
    return prisma.movie.findMany({
        where,
        skip,
        take,
        orderBy,
        include: movieInclude,
    });
};

const countMovies = async (where) => {
    return prisma.movie.count({
        where,
    });
};

export {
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
};