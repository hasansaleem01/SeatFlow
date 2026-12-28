import {
    ApiResponse,
} from "../../utils/ApiResponse.utils.js";

import {
    getAllGenres,
    getAllLanguages,
    createMovie,
    getMovieById,
    updateMovie,
    deleteMovie,
    getMovies,
} from "./movie.service.js";

const listGenres = async (req, res) => {
    const genres = await getAllGenres();

    return res.status(200).json(
        new ApiResponse(
            genres,
            "Genres fetched successfully"
        )
    );
};

const listLanguages = async (req, res) => {
    const languages = await getAllLanguages();

    return res.status(200).json(
        new ApiResponse(
            languages,
            "Languages fetched successfully"
        )
    );
};

const addMovie = async (req, res) => {
    const movie = await createMovie(
        req.validatedBody
    );

    return res.status(201).json(
        new ApiResponse(
            movie,
            "Movie created successfully"
        )
    );
};

const getMovie = async (req, res) => {
    const { movieId } = req.validatedParams;

    const movie = await getMovieById(movieId);

    return res.status(200).json(
        new ApiResponse(
            movie,
            "Movie fetched successfully"
        )
    );
};

const editMovie = async (req, res) => {
    const { movieId } = req.validatedParams;

    const movie = await updateMovie(
        movieId,
        req.validatedBody
    );

    return res.status(200).json(
        new ApiResponse(
            movie,
            "Movie updated successfully"
        )
    );
};

const removeMovie = async (req, res) => {
    const { movieId } = req.validatedParams;

    await deleteMovie(movieId);

    return res.status(200).json(
        new ApiResponse(
            null,
            "Movie deleted successfully"
        )
    );
};

const listMovies = async (req, res) => {
    const result = await getMovies(
        req.validatedQuery
    );

    return res.status(200).json(
        new ApiResponse(
            result,
            "Movies fetched successfully"
        )
    );
};

export {
    listGenres,
    listLanguages,
    addMovie,
    getMovie,
    editMovie,
    removeMovie,
    listMovies,
};