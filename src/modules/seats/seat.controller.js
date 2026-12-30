import {
    ApiResponse,
} from "../../utils/ApiResponse.utils.js";

import {
    updateSeat,
} from "./seat.service.js";

const editSeat = async (req, res) => {
    const { seatId } = req.validatedParams;

    const seat = await updateSeat(
        seatId,
        req.user.id,
        req.validatedBody
    );

    return res.status(200).json(
        new ApiResponse(
            seat,
            "Seat updated successfully"
        )
    );
};

export { editSeat };