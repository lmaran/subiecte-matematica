// From Web
import { createWebErrorFactory, type WebErrorCodeDetail, type WebErrorFactory } from "#web/shared/errors/web-error.factory.js";

// From Shared
import { ERROR_TYPES } from "#shared/errors/error-types.js";

export const AUTH_WEB_ERROR_CODES = {
    UNAUTHENTICATED: "UNAUTHENTICATED",
    UNAUTHORIZED: "UNAUTHORIZED",
    AUTH_CONFIRM_EMAIL_INVALID_TOKEN: "AUTH_CONFIRM_EMAIL_INVALID_TOKEN",
} as const;

export type AuthWebErrorCode = (typeof AUTH_WEB_ERROR_CODES)[keyof typeof AUTH_WEB_ERROR_CODES];

export const AUTH_WEB_ERROR_CODE_DETAILS: Record<AuthWebErrorCode, WebErrorCodeDetail> = {
    UNAUTHENTICATED: { message: "Access neautentificat", type: ERROR_TYPES.AUTHENTICATION_ERROR },
    UNAUTHORIZED: { message: "Lipsă permisiuni", type: ERROR_TYPES.AUTHORIZATION_ERROR },
    AUTH_CONFIRM_EMAIL_INVALID_TOKEN: {
        message: "Token-ul din link-ul de confirmare este invalid",
        type: ERROR_TYPES.VALIDATION_ERROR,
    },
};

export const authWebErr: WebErrorFactory<AuthWebErrorCode> = createWebErrorFactory(AUTH_WEB_ERROR_CODE_DETAILS);
