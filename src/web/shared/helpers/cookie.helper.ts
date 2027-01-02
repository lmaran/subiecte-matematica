// From Libraries
import { Request, Response } from "express";
import { randomBytes } from "crypto";

// From Infrastructure
import config from "#infrastructure/runtime/config.js";

/*
Responsabilități diferite:
- auth = identitate
- csrf = protecție request
- device = tracking
*/

const BASE_COOKIE_OPTIONS = {
    httpOnly: true, // if true, JavaScript will not be able to read this cookie. Protection against XSS (Cross-Site Scripting))
    sameSite: "strict" as const, // sameSite: "lax" // dacă vrei UX mai bun (ex: să poți face login dintr-un email care deschide o pagină externă), dar cu risc mai mare de CSRF
    secure: config.env === "production", // in production the cookie is sent only over https
    path: "/",
    // maxAge: ... // fără maxAge, cookie-ul devine session cookie și dispare când se închide browserul
};
const authCookies = {
    // Pentru simplitate, am ales să folosesc să unific csrfCookie cu authCookis (csrfCookie și authCookies se apelează în aceleași situații)
    set(res: Response, accessToken: string, refreshToken: string, currentCsrfToken?: string): string {
        res.cookie("access_token", accessToken, {
            ...BASE_COOKIE_OPTIONS,
            maxAge: config.accessTokenExpiresInMs, // identic ca la JWT
        });

        res.cookie("refresh_token", refreshToken, {
            ...BASE_COOKIE_OPTIONS,
            maxAge: config.refreshTokenExpiresInMs,
        });

        // Protecție împotriva CSRF - Cross-Site Request Forgery
        // JavaScript îl citește și îl trimite în header-ul "X-XSRF-TOKEN" la fiecare request
        const csrfToken = currentCsrfToken ?? randomBytes(32).toString("hex");
        res.cookie("XSRF-TOKEN", csrfToken, {
            ...BASE_COOKIE_OPTIONS,
            httpOnly: false, // pentru a putea fi citit de JavaScript
            maxAge: config.refreshTokenExpiresInMs, // expiră odată cu refresh token-ul (adică perioada în care utilizatorul poate lucra fara să i se ceara parola).
        });

        return csrfToken;
    },

    // La ștergere contează în principal să avem potrivire la path, domain și sameSite/secure (nu și la httpOnly)
    // Păstrăm XSRF-TOKEN stabil între logout/login ca să nu invalideze formularele deja deschise în alte tab-uri.
    clear(res: Response): void {
        res.clearCookie("access_token", BASE_COOKIE_OPTIONS);
        res.clearCookie("refresh_token", BASE_COOKIE_OPTIONS);
    },
};

// export const csrfCookie = {
//     set(res: Response): string {
//         const token = randomBytes(32).toString("hex");

//         res.cookie("XSRF-TOKEN", token, {
//             ...BASE_COOKIE_OPTIONS,
//             httpOnly: false, // pentru a putea fi citit de JavaScript
//             maxAge: config.accessTokenExpiresInMs, // expiră odată cu access token-ul
//         });

//         return token;
//     },

//     clear(res: Response): void {
//         res.clearCookie("XSRF-TOKEN", BASE_COOKIE_OPTIONS);
//     },
// };

const deviceCookie = {
    set(res: Response, deviceId: string): void {
        res.cookie("device_id", deviceId, {
            ...BASE_COOKIE_OPTIONS,
            maxAge: 365 * 24 * 60 * 60 * 1000, // 1 an
        });
    },

    get(req: Request): string | undefined {
        return req.cookies["device_id"];
    },
};
export const cookieHelper = { authCookies, deviceCookie };
