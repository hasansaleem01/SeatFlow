import {
    ApiResponse,
} from "../../utils/ApiResponse.utils.js";

import {
    createScreen,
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

export { addScreen };