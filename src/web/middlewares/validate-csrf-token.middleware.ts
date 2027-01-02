// From Libraries
import { Request, Response, NextFunction } from "express";
import { timingSafeEqual } from "crypto";

// From Shared
import { ERROR_TYPES } from "#shared/errors/error-types.js";

const CSRF_COOKIE_NAME = "XSRF-TOKEN";
const CSRF_HEADER_NAME = "x-xsrf-token";

/*
    - JS citește token-ul din cookie și îl trimite în header la fiecare request: headers: {"X-XSRF-TOKEN": "tokenul-din-cookie"}
    - Server-ul compară token-ul din header cu cel din cookie
*/

export const validateCsrfToken = (req: Request, res: Response, next: NextFunction) => {
    const method = req.method;

    // GET/HEAD/OPTIONS nu au nevoie de CSRF
    if (["GET", "HEAD", "OPTIONS"].includes(method)) {
        return next();
    }

    // Unele rute nu au încă token CSRF
    if (req.method === "POST" && ["/autentificare", "/inregistrare", "/am-uitat-parola", "/reseteaza-parola"].includes(req.path)) {
        return next();
    }

    const tokenFromCookie = req.cookies[CSRF_COOKIE_NAME];
    // console.log("Token from cookie:", tokenFromCookie);
    const tokenFromHeader = req.headers[CSRF_HEADER_NAME] as string; // pentru cereri venite din JS
    const tokenFromBody = req.body?._csrf as string; // Form submissions include the token from res.locals.

    const tokenFromRequest = tokenFromHeader ?? tokenFromBody;
    // console.log("Token from request:", tokenFromRequest);

    if (!tokenFromCookie || !tokenFromRequest) {
        if (res.locals.jsonResponse) {
            return next({ type: ERROR_TYPES.AUTHORIZATION_ERROR, code: "CSRF_TOKEN_MISSING", message: "Lipsește token-ul CSRF" });
        }
        return res.status(403).json({ message: "Lipsește token-ul CSRF" });
    }

    const cookieBuffer = Buffer.from(tokenFromCookie);
    const requestBuffer = Buffer.from(tokenFromRequest);

    const valid = cookieBuffer.length === requestBuffer.length && timingSafeEqual(cookieBuffer, requestBuffer);

    if (!valid) {
        if (res.locals.jsonResponse) {
            return next({ type: ERROR_TYPES.AUTHORIZATION_ERROR, code: "CSRF_TOKEN_INVALID", message: "Validarea token-ului CSRF a eșuat" });
        }
        return res.status(403).json({ message: "Validarea token-ului CSRF a eșuat" });
    }

    next();
};
