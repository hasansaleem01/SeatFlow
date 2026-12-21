import { registerSchema } from "./auth.validator.js";import { Router } from "express";


import { validate } from "../../middlewares/validate.middleware.js";
import { ApiResponse } from "../../utils/ApiResponse.utils.js";

const router = Router();

if (process.env.NODE_ENV === "development") {
    router.post(
        "/validate-registration",
        validate(registerSchema),
        (req, res) => {
            const { fullName, email } = req.validatedBody;

            return res.status(200).json(
                new ApiResponse(
                    { fullName, email },
                    "Registration data validated successfully"
                )
            );
        }
    );
}

export default router;