// From Libraries
import { NextFunction, Request, Response } from "express";

// From Shared
import { ERROR_TYPES } from "#shared/errors/error-types.js";

type CounterRecord = {
    count: number;
    expiresAt: number;
};

/*
    Utilizare: rateLimit(3, 60 * 1000); // max 3 req pe minut, per IP
    Pentru productie, store-ul in-memory poate fi inlocuit cu Redis.
*/
export const rateLimit =
    (max: number, windowMs: number) =>
    (req: Request, res: Response, next: NextFunction): void => {
        const routePath = req.route?.path || req.path;
        const key = `${req.ip}:${req.method}:${req.baseUrl}${routePath}`;
        const now = Date.now();

        const store = rateLimitStore.get(key);

        if (!store || store.expiresAt <= now) {
            rateLimitStore.set(key, {
                count: 1,
                expiresAt: now + windowMs,
            });
            next();
            return;
        }

        if (store.count >= max) {
            const retryAfter = Math.ceil((store.expiresAt - now) / 1000);
            res.setHeader("Retry-After", retryAfter);

            next({
                type: ERROR_TYPES.VALIDATION_ERROR,
                code: "TOO_MANY_REQUESTS",
                message: "Prea multe cereri. Incearca din nou mai tarziu.",
                devDetails: {
                    key,
                    retryAfterSeconds: retryAfter,
                },
            });
            return;
        }

        store.count += 1;
        next();
    };

const rateLimitStore = new Map<string, CounterRecord>();
