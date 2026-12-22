import { registerUser } from "./auth.service.js";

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

export { register };