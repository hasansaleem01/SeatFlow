import "dotenv/config";

const cookieOptions = {
    httpOnly: true,

    secure: process.env.NODE_ENV === "production",

    sameSite: "strict",

    path: "/api/v1/auth",
};

const setRefreshCookie = (res, token, expiresAt) => {
    res.cookie("refreshToken", token, {
        ...cookieOptions,
        expires: expiresAt,
    });
};

const clearRefreshCookie = (res) => {
    res.clearCookie("refreshToken", cookieOptions);
};

export {
    setRefreshCookie,
    clearRefreshCookie,
};