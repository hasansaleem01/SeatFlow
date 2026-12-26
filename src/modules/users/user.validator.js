import { z } from "zod";

import {
    registerSchema,
    loginSchema,
} from "../auth/auth.validator.js";

const updateProfileSchema = z.strictObject({
    fullName: registerSchema.shape.fullName,
});

const changePasswordSchema = z.strictObject({
    currentPassword: loginSchema.shape.password,

    newPassword: registerSchema.shape.password,
});

export {
    updateProfileSchema,
    changePasswordSchema,
};