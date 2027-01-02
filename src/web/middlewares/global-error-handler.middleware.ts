// From Libraries
import { ErrorRequestHandler } from "express";

// From Web
import { normalizeUnknownError } from "#web/shared/errors/normalize-unknown-error.js";
import { getHttpCode, isOperationalError } from "#web/shared/errors/error-type-details.js";
import { getErrorViewModel } from "#web/shared/presenters/error.presenter.js";
import { sendApiError } from "#web/shared/errors/send-api-error.js";

// From Infrastructure
import { logger } from "#infrastructure/observability/logging/pino/logger.js";

export const globalErrorHandler: ErrorRequestHandler = (unknownError, req, res, _next) => {
    if (res.locals.jsonResponse && unknownError instanceof SyntaxError && "status" in unknownError && unknownError.status === 400) {
        res.status(400).json({ success: false, error: { code: "INVALID_JSON", message: "Invalid JSON request body." } });
        return;
    }
    if (res.locals.jsonResponse && unknownError instanceof Error && "status" in unknownError && unknownError.status === 413) {
        res.status(413).json({ success: false, error: { code: "PAYLOAD_TOO_LARGE", message: "Request body is too large." } });
        return;
    }

    const appError = normalizeUnknownError(unknownError);

    if (!isOperationalError(appError.type)) {
        logger.error(
            {
                requestId: req.headers["x-request-id"],
                method: req.method,
                path: req.originalUrl,
                code: appError.code,
                message: appError.message,
                details: appError.details,
                devDetails: appError.devDetails,
            },
            "[programmer-error]",
        );
    }

    if (res.locals.jsonResponse) {
        sendApiError(res, req, appError);
        return;
    }

    const errorVM = getErrorViewModel(appError);

    const httpCode = getHttpCode(appError.type);
    res.status(httpCode).render("error", errorVM);
};
