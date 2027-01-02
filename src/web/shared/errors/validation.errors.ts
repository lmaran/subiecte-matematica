// From Web
import { createWebErrorFactory, type WebErrorCodeDetail, type WebErrorFactory } from "#web/shared/errors/web-error.factory.js";

// From Shared
import { ERROR_TYPES } from "#shared/errors/error-types.js";

export const VALIDATION_WEB_ERROR_CODES = {
    FORM_VALIDATION_ERROR: "FORM_VALIDATION_ERROR",
    INVALID_INPUT: "INVALID_INPUT",
    TOO_MANY_REQUESTS: "TOO_MANY_REQUESTS",
} as const;

export type ValidationWebErrorCode = (typeof VALIDATION_WEB_ERROR_CODES)[keyof typeof VALIDATION_WEB_ERROR_CODES];

export const VALIDATION_WEB_ERROR_CODE_DETAILS: Record<ValidationWebErrorCode, WebErrorCodeDetail> = {
    FORM_VALIDATION_ERROR: { message: "Cererea are câmpuri invalide", type: ERROR_TYPES.VALIDATION_ERROR },
    INVALID_INPUT: { message: "Input invalid", type: ERROR_TYPES.VALIDATION_ERROR },
    TOO_MANY_REQUESTS: { message: "Prea multe cereri. Incearca din nou mai tarziu", type: ERROR_TYPES.VALIDATION_ERROR },
};

export const validationWebErr: WebErrorFactory<ValidationWebErrorCode> = createWebErrorFactory(VALIDATION_WEB_ERROR_CODE_DETAILS);
