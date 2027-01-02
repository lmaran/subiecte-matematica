// From Libraries
import { Response, Request } from "express";

// From Web
import { mapAppErrorToApi } from "#web/shared/errors/map-app-error-to-api.js";

// From Shared
import { AppError } from "#shared/result/result.js";

const getRequestId = (req: Request): string | undefined => {
    const requestIdHeader = req.headers["x-request-id"];

    if (typeof requestIdHeader === "string") return requestIdHeader;
    if (Array.isArray(requestIdHeader) && requestIdHeader.length > 0) return requestIdHeader[0];

    return undefined;
};

export const sendApiError = (res: Response, req: Request, error: AppError): void => {
    const requestId = getRequestId(req);

    const apiError = mapAppErrorToApi({
        error,
        ...(requestId ? { requestId } : {}),
    });

    res.status(apiError.httpCode).json(apiError.body);
};
