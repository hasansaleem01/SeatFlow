import {
    ApiResponse,
} from "../../utils/ApiResponse.utils.js";

import {
    getAllCities,
    createTheatre,
    getMyTheatres,
    updateTheatre,
    deleteTheatre,
    getPendingTheatres,
    changeTheatreStatus,
    getPublicTheatres,
getPublicTheatreById,
} from "./theatre.service.js";

const listCities = async (req, res) => {
    const cities = await getAllCities();

    return res.status(200).json(
        new ApiResponse(
            cities,
            "Cities fetched successfully"
        )
    );
};

const addTheatre = async (req, res) => {
    const theatre = await createTheatre(
        req.user.id,
        req.validatedBody
    );

    return res.status(201).json(
        new ApiResponse(
            theatre,
            "Theatre submitted for approval"
        )
    );
};

const listMyTheatres = async (req, res) => {
    const theatres = await getMyTheatres(
        req.user.id
    );

    return res.status(200).json(
        new ApiResponse(
            theatres,
            "Your theatres fetched successfully"
        )
    );
};

const editTheatre = async (req, res) => {
    const { theatreId } = req.validatedParams;

    const theatre = await updateTheatre(
        theatreId,
        req.user.id,
        req.validatedBody
    );

    return res.status(200).json(
        new ApiResponse(
            theatre,
            "Theatre updated and submitted for approval"
        )
    );
};

const removeTheatre = async (req, res) => {
    const { theatreId } = req.validatedParams;

    await deleteTheatre(
        theatreId,
        req.user.id
    );

    return res.status(200).json(
        new ApiResponse(
            null,
            "Theatre deleted successfully"
        )
    );
};

const listPendingTheatres = async (req, res) => {
    const theatres = await getPendingTheatres();

    return res.status(200).json(
        new ApiResponse(
            theatres,
            "Pending theatres fetched successfully"
        )
    );
};

const modifyTheatreStatus = async (req, res) => {
    const { theatreId } = req.validatedParams;

    const result = await changeTheatreStatus(
        theatreId,
        req.validatedBody
    );

    return res.status(200).json(
        new ApiResponse(
            result,
            "Theatre status updated successfully"
        )
    );
};

const listPublicTheatres = async (req, res) => {
    const result = await getPublicTheatres(
        req.validatedQuery
    );

    return res.status(200).json(
        new ApiResponse(
            result,
            "Theatres fetched successfully"
        )
    );
};

const getPublicTheatre = async (req, res) => {
    const { theatreId } = req.validatedParams;

    const theatre = await getPublicTheatreById(
        theatreId
    );

    return res.status(200).json(
        new ApiResponse(
            theatre,
            "Theatre fetched successfully"
        )
    );
};

export {
    listCities,
    addTheatre,
    listMyTheatres,
    editTheatre,
    removeTheatre,
    listPendingTheatres,
    modifyTheatreStatus,
    listPublicTheatres,
    getPublicTheatre,
};