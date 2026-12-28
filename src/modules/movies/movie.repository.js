import prisma from "../../config/database.js";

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
export {
    findAllGenres,
    findAllLanguages,
    countGenresByIds,
    countLanguagesByIds,
    createMovieRecord,
};