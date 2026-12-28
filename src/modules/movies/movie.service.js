import {
    ApiError,
} from "../../utils/ApiError.utils.js";

import {
    findAllGenres,
    findAllLanguages,
    countGenresByIds,
    countLanguagesByIds,
    createMovieRecord,
} from "./movie.repository.js";

const getAllGenres = async () => {
    return findAllGenres();
};

const getAllLanguages = async () => {
    return findAllLanguages();
};

const createMovie = async (data) => {
    const {
        genreIds,
        languageIds,
    } = data;

    const [genreCount, languageCount] = await Promise.all([
        countGenresByIds(genreIds),
        countLanguagesByIds(languageIds),
    ]);

    if (genreCount !== genreIds.length) {
        throw new ApiError(
            400,
            "One or more genres do not exist",
            "INVALID_GENRES"
        );
    }

    if (languageCount !== languageIds.length) {
        throw new ApiError(
            400,
            "One or more languages do not exist",
            "INVALID_LANGUAGES"
        );
    }

    const movie = await createMovieRecord(data);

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

export {
    getAllGenres,
    getAllLanguages,
    createMovie,
};