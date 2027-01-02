// From Libraries
import { Request, Response, NextFunction } from "express";

export const setCsrfToken = (req: Request, res: Response, next: NextFunction) => {
    const csrfToken = req.cookies["XSRF-TOKEN"];

    res.locals.csrfToken = csrfToken;

    next();
};
