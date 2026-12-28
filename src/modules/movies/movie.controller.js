import {
    ApiResponse,
} from "../../utils/ApiResponse.utils.js";

import {
    getAllGenres,
    getAllLanguages,
    createMovie,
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

export {
    listGenres,
    listLanguages,
    addMovie,
};