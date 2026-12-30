import {
    ApiResponse,
} from "../../utils/ApiResponse.utils.js";

import {
    createScreen,
    getTheatreScreens,
    getScreenById,
getScreenSeatLayout,
updateScreen,
deleteScreen,
} from "./screen.service.js";

const addScreen = async (req, res) => {
    const { theatreId } = req.validatedParams;

    const screen = await createScreen(
        theatreId,
        req.user.id,
        req.validatedBody
    );

    return res.status(201).json(
        new ApiResponse(
            screen,
            "Screen and seats created successfully"
        )
    );
};

const listTheatreScreens = async (req, res) => {
    const { theatreId } = req.validatedParams;

    const result = await getTheatreScreens(
        theatreId,
        req.user.id
    );

    return res.status(200).json(
        new ApiResponse(
            result,
            "Screens fetched successfully"
        )
    );
};

const getScreen = async (req, res) => {
    const { screenId } = req.validatedParams;

    const screen = await getScreenById(
        screenId,
        req.user.id
    );

    return res.status(200).json(
        new ApiResponse(
            screen,
            "Screen fetched successfully"
        )
    );
};

const getSeatLayout = async (req, res) => {
    const { screenId } = req.validatedParams;

    const layout = await getScreenSeatLayout(
        screenId,
        req.user.id
    );

    return res.status(200).json(
        new ApiResponse(
            layout,
            "Seat layout fetched successfully"
        )
    );
};

const editScreen = async (req, res) => {
    const { screenId } = req.validatedParams;

    const screen = await updateScreen(
        screenId,
        req.user.id,
        req.validatedBody
    );

    return res.status(200).json(
        new ApiResponse(
            screen,
            "Screen updated successfully"
        )
    );
};

const removeScreen = async (req, res) => {
    const { screenId } = req.validatedParams;

    await deleteScreen(
        screenId,
        req.user.id
    );

    return res.status(200).json(
        new ApiResponse(
            null,
            "Screen deleted successfully"
        )
    );
};



export {
    addScreen,
    listTheatreScreens,
    getScreen,
    getSeatLayout,
    editScreen,
    removeScreen,
};