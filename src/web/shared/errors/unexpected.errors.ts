// From Web
import { createWebErrorFactory, type WebErrorCodeDetail, type WebErrorFactory } from "#web/shared/errors/web-error.factory.js";

// From Shared
import { ERROR_TYPES } from "#shared/errors/error-types.js";

export const UNEXPECTED_WEB_ERROR_CODES = {
    UNEXPECTED_ERROR: "UNEXPECTED_ERROR",
} as const;

export type UnexpectedWebErrorCode = (typeof UNEXPECTED_WEB_ERROR_CODES)[keyof typeof UNEXPECTED_WEB_ERROR_CODES];

export const UNEXPECTED_WEB_ERROR_CODE_DETAILS: Record<UnexpectedWebErrorCode, WebErrorCodeDetail> = {
    UNEXPECTED_ERROR: { message: "Eroare necunoscută", type: ERROR_TYPES.UNEXPECTED_ERROR },
};

export const unexpectedWebErr: WebErrorFactory<UnexpectedWebErrorCode> = createWebErrorFactory(UNEXPECTED_WEB_ERROR_CODE_DETAILS);
