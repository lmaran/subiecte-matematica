// From Web
import { getHttpCode, isOperationalError } from "#web/shared/errors/error-type-details.js";

// From Infrastructure
import config from "#infrastructure/runtime/config.js";

// From Shared
import { AppError } from "#shared/result/result.js";

export type ApiErrorResponseBody = {
    success: false;
    error: {
        type: AppError["type"];
        code: string;
        message: string;
        requestId?: string;
        validationErrors?: Record<string, string>;
        details?: string;
        devDetails?: unknown;
    };
};

export type ApiErrorProjection = {
    httpCode: number;
    body: ApiErrorResponseBody;
};

export type MapAppErrorToApiInput = {
    error: AppError;
    requestId?: string;
};

export const mapAppErrorToApi = ({ error, requestId }: MapAppErrorToApiInput): ApiErrorProjection => {
    const httpCode = getHttpCode(error.type);
    const operational = isOperationalError(error.type);
    const canExposeDevDetails = config.isDevEnvironment && operational;

    return {
        httpCode: httpCode,
        body: {
            success: false,
            error: {
                type: error.type,
                code: error.code,
                message: error.message,
                ...(requestId && { requestId }),
                ...(error.validationErrors && { validationErrors: error.validationErrors }),
                ...(error.details && { details: error.details }),
                ...(canExposeDevDetails && error.devDetails !== undefined && { devDetails: error.devDetails }),
            },
        },
    };
};
