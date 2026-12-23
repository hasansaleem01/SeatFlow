import { registerUser,loginUser } from "./auth.service.js";

import { ApiResponse } from "../../utils/ApiResponse.utils.js";

const register = async (req, res) => {
    const user = await registerUser(req.validatedBody);

    return res.status(201).json(
        new ApiResponse(
            user,
            "User registered successfully"
        )
    );
};

const login = async (req, res) => {
    const result = await loginUser(req.validatedBody);

    res.set("Cache-Control", "no-store");

    return res.status(200).json(
        new ApiResponse(
            result,
            "User logged in successfully"
        )
    );
};

const getCurrentUser = async (req, res) => {
    return res.status(200).json(
        new ApiResponse(
            req.user,
            "Current user retrieved successfully"
        )
    );
};

export { register, login, getCurrentUser };