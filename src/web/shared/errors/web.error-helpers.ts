// From Web
import { VALIDATION_WEB_ERROR_CODES, VALIDATION_WEB_ERROR_CODE_DETAILS } from "#web/shared/errors/validation.errors.js";

// From Shared
import { err, type Err, type ValidationError } from "#shared/result/result.js";
import { ERROR_TYPES } from "#shared/errors/error-types.js";

// ============================================================
// Helpers specifice pentru presentation layer
// ============================================================

export const validationErr = (validationErrors: Record<string, string>, message?: string): Err<ValidationError> =>
    err({
        type: ERROR_TYPES.VALIDATION_ERROR,
        code: VALIDATION_WEB_ERROR_CODES.FORM_VALIDATION_ERROR,
        message: message ?? VALIDATION_WEB_ERROR_CODE_DETAILS.FORM_VALIDATION_ERROR.message,
        validationErrors,
    });

export const prettyDetails = (details: unknown): string | undefined => {
    if (details == null) return undefined;

    if (typeof details === "object") {
        return JSON.stringify(details, null, 2);
    }

    if (typeof details === "string") {
        try {
            return JSON.stringify(JSON.parse(details), null, 2);
        } catch {
            return details;
        }
    }

    return String(details);
};
