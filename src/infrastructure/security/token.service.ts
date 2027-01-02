// From Libraries
import crypto, { hash } from "crypto";
import jwt from "jsonwebtoken";

// From Application
import type { AuthUser } from "#application/auth/shared/auth-user.type.js";

// From Infrastructure
import config from "#infrastructure/runtime/config.js";

// type AccessTokenPayload = {
//     userId: string;
//     // organizationId?: string; // pentru multi-organization
//     // roles?: string[];
// };

// type TokenServiceConfig = {
//     secret: string;
//     expiresIn: string; // ex: "15m", "1h", "7d"
// };

const generateRandomUUID = (): string => {
    // Recomandat pentru ID-uri unice (de entitate)
    return crypto.randomUUID(); // "3f50c8e4-1c2b-4b7e-9a1d-6f9d2e8c4a11" (36 chars with hyphens).
};

const generateToken = (bytes: number = 32): string => {
    // Recomandat pentru ID-uri unice (de entitate)
    // return crypto.randomUUID(); // "3f50c8e4-1c2b-4b7e-9a1d-6f9d2e8c4a11" (36 chars with hyphens).

    // Recomandat pentru:
    // - token-uri de resetare parolă (având o durată de viață scurtă (ex: 15 min), poți reduce la 16 bytes, adică 32 de caractere hex)
    // - token-uri de confirmare email (având o durată de viață mai lunga (ex: 1h), folosește 32 bytes, adică 64 de caractere hex)
    // - refresh token-uri (având o durată de viață mai lunga (ex: 7 zile), folosește 32 bytes, adică 64 de caractere hex)
    // - token-uri de autentificare (dacă nu folosești JWT)
    return crypto.randomBytes(bytes).toString("hex"); // "9f1c2e7a4b8d... (32 bytes -> 64 caractere hexadecimal)". Fără pattern predictibil, foarte greu de ghicit.
};

const hashToken = (token: string): string => {
    return crypto.createHash("sha256").update(token).digest("hex");
};

const generateAccessToken = (payload: AuthUser): string => {
    return jwt.sign(payload, config.accessTokenSecret, {
        expiresIn: config.accessTokenExpiresInMs,
    });
};

const verifyAccessToken = (token: string): AuthUser | null => {
    try {
        return jwt.verify(token, config.accessTokenSecret) as AuthUser;
    } catch {
        return null;
    }
};

export const tokenService = {
    generateRandomUUID,

    generateToken,
    hashToken,

    generateAccessToken,
    verifyAccessToken,
};
