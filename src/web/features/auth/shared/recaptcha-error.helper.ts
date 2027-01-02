// From Libraries
import type { Request } from "express";

// From Infrastructure
import { RECAPTCHA_INFRA_ERROR_CODES } from "#infrastructure/integrations/captcha/recaptcha/recaptcha.errors.js";
import { logger } from "#infrastructure/observability/logging/pino/logger.js";

// From Shared
import type { AppError } from "#shared/result/result.js";

const networkCodes = new Set(["ECONNREFUSED", "ECONNRESET", "ENOTFOUND", "EAI_AGAIN", "ETIMEDOUT", "UND_ERR_CONNECT_TIMEOUT", "UND_ERR_SOCKET"]);

export const logRecaptchaError = (req: Request, error: AppError): void => {
    if (
        ![
            RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_API_REQUEST_FAILED,
            RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_API_RESPONSE_FAILED,
            RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_API_ERROR_RESPONSE_READ_FAILED,
            RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_API_RESPONSE_READ_FAILED,
            RECAPTCHA_INFRA_ERROR_CODES.RECAPTCHA_API_RESPONSE_INVALID_JSON,
        ].some((code) => code === error.code)
    )
        return;

    const details = error.devDetails;
    if (typeof details !== "object" || details === null) {
        logger.error({ requestId: req.headers["x-request-id"], code: error.code }, "reCAPTCHA verification failed");
        return;
    }

    const operation =
        "operation" in details &&
        typeof details.operation === "string" &&
        ["request", "error-response", "response", "response-json"].includes(details.operation)
            ? details.operation
            : undefined;
    const status = "status" in details && typeof details.status === "number" ? details.status : undefined;
    const cause = "error" in details && details.error instanceof Error ? details.error : undefined;
    const errorType = cause instanceof SyntaxError ? "SyntaxError" : cause instanceof TypeError ? "TypeError" : cause ? "Error" : undefined;
    const underlying = cause?.cause;
    const networkCode =
        typeof underlying === "object" &&
        underlying !== null &&
        "code" in underlying &&
        typeof underlying.code === "string" &&
        networkCodes.has(underlying.code)
            ? underlying.code
            : undefined;

    logger.error(
        { requestId: req.headers["x-request-id"], code: error.code, operation, status, errorType, networkCode },
        "reCAPTCHA verification failed",
    );
};
