import "dotenv/config";
import jwt from "jsonwebtoken";
import { randomBytes, createHash } from "node:crypto";

const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET;

const accessTokenExpiry =
    process.env.ACCESS_TOKEN_EXPIRY || "15m";

if (!/^[a-fA-F0-9]{64}$/.test(accessTokenSecret || "")) {
    throw new Error(
        "ACCESS_TOKEN_SECRET must contain 64 hexadecimal characters"
    );
}

const generateAccessToken = (userId, sessionId) => {
    return jwt.sign(
        {
            type: "access",
            sid: sessionId,
        },
        accessTokenSecret,
        {
            algorithm: "HS256",
            subject: userId,
            issuer: "seatflow-api",
            audience: "seatflow-client",
            expiresIn: accessTokenExpiry,
        }
    );
};

const verifyAccessToken = (token) => {
    const payload = jwt.verify(token, accessTokenSecret, {
        algorithms: ["HS256"],
        issuer: "seatflow-api",
        audience: "seatflow-client",
    });

    if (
        typeof payload !== "object" ||
        payload.type !== "access" ||
        typeof payload.sub !== "string" ||
        typeof payload.sid !== "string" ||
        typeof payload.exp !== "number"
    ) {
        throw new jwt.JsonWebTokenError(
            "Invalid token claims"
        );
    }

    return payload;
};

const generateRefreshToken = () => {
    return randomBytes(32).toString("hex");
};

const hashRefreshToken = (token) => {
    return createHash("sha256")
        .update(token)
        .digest("hex");
};

export {
    generateAccessToken,
    verifyAccessToken,
    generateRefreshToken,
    hashRefreshToken,
};