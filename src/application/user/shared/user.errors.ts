// From Application
import { createAppErrorFactory, type AppErrorFactory } from "#application/shared/app-error.factory.js";

// From Shared
import { ERROR_TYPES, type ErrorType } from "#shared/errors/error-types.js";

export const USER_ERROR_CODES = {
    USER_NOT_FOUND: "AUTH_USER_NOT_FOUND",
    USER_INACTIVE: "USER_INACTIVE",
    USER_PRIMARY_EMAIL_ALREADY_EXISTS: "USER_PRIMARY_EMAIL_ALREADY_EXISTS",
} as const;

export type UserErrorCode = (typeof USER_ERROR_CODES)[keyof typeof USER_ERROR_CODES];

export const USER_ERROR_CODE_DETAILS: Record<UserErrorCode, { message: string; type: ErrorType }> = {
    AUTH_USER_NOT_FOUND: { message: "Utilizator negăsit", type: ERROR_TYPES.NOT_FOUND_ERROR },
    USER_INACTIVE: { message: "Contul este inactiv.", type: ERROR_TYPES.CONFLICT_ERROR },
    USER_PRIMARY_EMAIL_ALREADY_EXISTS: { message: "Există deja un utilizator cu această adresă de email", type: ERROR_TYPES.CONFLICT_ERROR },
};

export const userAppErr: AppErrorFactory<UserErrorCode> = createAppErrorFactory(USER_ERROR_CODE_DETAILS);
