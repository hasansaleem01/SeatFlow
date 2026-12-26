import { ApiResponse } from "../../utils/ApiResponse.utils.js";

import {
    clearRefreshCookie,
} from "../../utils/cookie.utils.js";

import {
    getMyProfile,
    updateMyProfile,
    changeMyPassword,
} from "./user.service.js";

const getProfile = async (req, res) => {
    const user = await getMyProfile(req.user.id);

    return res.status(200).json(
        new ApiResponse(
            user,
            "Profile fetched successfully"
        )
    );
};

const updateProfile = async (req, res) => {
    const user = await updateMyProfile(
        req.user.id,
        req.validatedBody
    );

    return res.status(200).json(
        new ApiResponse(
            user,
            "Profile updated successfully"
        )
    );
};

const changePassword = async (req, res) => {
    await changeMyPassword(
        req.user.id,
        req.validatedBody
    );

    clearRefreshCookie(res);

    return res.status(200).json(
        new ApiResponse(
            null,
            "Password changed successfully. Please log in again"
        )
    );
};

export {
    getProfile,
    updateProfile,
    changePassword,
};