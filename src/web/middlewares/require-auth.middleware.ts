// From Libraries
import { NextFunction, Request, Response } from "express";

// From Shared
import { ERROR_TYPES } from "#shared/errors/error-types.js";

export const requireAuth = () => {
    return (req: Request, res: Response, next: NextFunction): void => {
        if (req.context?.user) {
            next();
            return;
        }

        if (res.locals.jsonResponse) {
            next({
                type: ERROR_TYPES.AUTHENTICATION_ERROR,
                code: "AUTH_REQUIRED",
                message: "Autentificarea este necesara pentru aceasta actiune.",
            });
            return;
        }

        if (req.method === "POST") {
            res.redirect(303, "/autentificare?status=require-authentication");
            return;
        }

        res.redirect("/autentificare?status=require-authentication");
        return;
    };
};
