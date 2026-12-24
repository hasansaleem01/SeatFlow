import { registerUser,loginUser } from "./auth.service.js";

import { ApiResponse } from "../../utils/ApiResponse.utils.js";

import {
    setRefreshCookie,
    clearRefreshCookie,
} from "../../utils/cookie.utils.js";

import {
    rotateRefreshToken,
    revokeSession,
    revokeAllSessions,
} from "./session.service.js";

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
    const userAgent = req.get("User-Agent");

    const {
        user,
        accessToken,
        refreshToken,
        expiresAt,
    } = await loginUser(
        req.validatedBody,
        userAgent
    );

    setRefreshCookie(
        res,
        refreshToken,
        expiresAt
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json(
        new ApiResponse(
            {
                user,
                accessToken,
            },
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

const refreshAccessToken = async (req, res) => {
    const rawToken = req.cookies?.refreshToken;

    try {
        const {
            accessToken,
            refreshToken,
            expiresAt,
        } = await rotateRefreshToken(rawToken);

        setRefreshCookie(
            res,
            refreshToken,
            expiresAt
        );

        res.set("Cache-Control", "no-store");

        return res.status(200).json(
            new ApiResponse(
                { accessToken },
                "Access token refreshed successfully"
            )
        );

    } catch (error) {
        if (error.statusCode === 401) {
            clearRefreshCookie(res);
        }

        throw error;
    }
};

const logout = async (req, res) => {
    await revokeSession(
        req.sessionId,
        req.user.id
    );

    clearRefreshCookie(res);

    return res.status(200).json(
        new ApiResponse(
            null,
            "Logged out successfully"
        )
    );
};

const logoutAll = async (req, res) => {
    await revokeAllSessions(req.user.id);

    clearRefreshCookie(res);

    return res.status(200).json(
        new ApiResponse(
            null,
            "Logged out from all devices"
        )
    );
};

export {
    register,
    login,
    getCurrentUser,
    refreshAccessToken,
    logout,
    logoutAll,
};