import { z } from "zod";

const registerSchema = z.strictObject({
    fullName: z
        .string()
        .trim()
        .min(2, "Full name must contain at least 2 characters")
        .max(100, "Full name cannot exceed 100 characters"),

    email: z
        .string()
        .trim()
        .toLowerCase()
        .max(255, "Email is too long")
        .pipe(z.email("Invalid email address")),

    password: z
        .string()
        .min(12, "Password must contain at least 12 characters")
        .max(128, "Password cannot exceed 128 characters"),
});

export { registerSchema };