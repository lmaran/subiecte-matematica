// From Infrastructure
import { createInfraErrorFactory, type InfraErrorFactory } from "#infrastructure/shared/infra-error.factory.js";

// From Shared
import { ERROR_TYPES, type ErrorType } from "#shared/errors/error-types.js";

export const USER_INFRA_ERROR_CODES = {
    POSTGRES_USER_CREATE_ONE_ERROR: "POSTGRES_USER_CREATE_ONE_ERROR",
    POSTGRES_USER_FIND_ONE_ERROR: "POSTGRES_USER_FIND_ONE_ERROR",
    POSTGRES_USER_FIND_MANY_ERROR: "POSTGRES_USER_FIND_MANY_ERROR",
    POSTGRES_USER_UPDATE_ERROR: "POSTGRES_USER_UPDATE_ERROR",
    POSTGRES_USER_DELETE_ERROR: "POSTGRES_USER_DELETE_ERROR",
    POSTGRES_USER_COUNT_ERROR: "POSTGRES_USER_COUNT_ERROR",
    POSTGRES_USER_INVALID_ID: "POSTGRES_USER_INVALID_ID",
} as const;

export type UserInfraErrorCode = (typeof USER_INFRA_ERROR_CODES)[keyof typeof USER_INFRA_ERROR_CODES];

export const USER_INFRA_ERROR_CODE_DETAILS: Record<UserInfraErrorCode, { message: string; type: ErrorType }> = {
    POSTGRES_USER_CREATE_ONE_ERROR: { message: "Eroare la crearea unui utilizator în baza de date", type: ERROR_TYPES.DATABASE_ERROR },
    POSTGRES_USER_FIND_ONE_ERROR: { message: "Eroare la găsirea unui utilizator în baza de date", type: ERROR_TYPES.DATABASE_ERROR },
    POSTGRES_USER_FIND_MANY_ERROR: { message: "Eroare la găsirea utilizatorilor în baza de date", type: ERROR_TYPES.DATABASE_ERROR },
    POSTGRES_USER_UPDATE_ERROR: { message: "Eroare la actualizarea utilizatorului", type: ERROR_TYPES.DATABASE_ERROR },
    POSTGRES_USER_DELETE_ERROR: { message: "Eroare la ștergerea utilizatorului", type: ERROR_TYPES.DATABASE_ERROR },
    POSTGRES_USER_COUNT_ERROR: { message: "Eroare la numărarea utilizatorilor", type: ERROR_TYPES.DATABASE_ERROR },
    POSTGRES_USER_INVALID_ID: { message: "ID utilizator invalid", type: ERROR_TYPES.VALIDATION_ERROR },
};

export const userInfraErr: InfraErrorFactory<UserInfraErrorCode> = createInfraErrorFactory(USER_INFRA_ERROR_CODE_DETAILS);
