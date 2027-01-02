// From Libraries
import { Request, Response, NextFunction } from "express";

// From Web
import { routeWebErr, ROUTE_WEB_ERROR_CODES } from "#web/shared/errors/route.errors.js";
export const notFoundMiddleware = (req: Request, res: Response, next: NextFunction): void => {
    if (req.originalUrl === "/.well-known/appspecific/com.chrome.devtools.json") {
        res.status(204).end();
        return;
    }

    next(
        routeWebErr(ROUTE_WEB_ERROR_CODES.ROUTE_NOT_FOUND, `Ruta negasita: ${req.method} ${req.originalUrl}`, undefined, {
            method: req.method,
            path: req.originalUrl,
        }).error,
    );
};
