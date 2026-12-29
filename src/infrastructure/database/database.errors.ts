// From Infrastructure
import { createInfraErrorFactory, type InfraErrorFactory } from "#infrastructure/errors/shared/infra-error.factory.js";

// From Shared
import { ERROR_TYPES, type ErrorType } from "#shared/errors/error-types.js";

export const DATABASE_INFRA_ERROR_CODES = {
    POSTGRES_DUPLICATE_KEY: "POSTGRES_DUPLICATE_KEY",
    POSTGRES_DUPLICATE_SLUG: "POSTGRES_DUPLICATE_SLUG",
    POSTGRES_DUPLICATE_CODE: "POSTGRES_DUPLICATE_CODE",
    POSTGRES_TEMPORARY_FORM_STATE_CREATE_ERROR: "POSTGRES_TEMPORARY_FORM_STATE_CREATE_ERROR",
    POSTGRES_TEMPORARY_FORM_STATE_TAKE_ERROR: "POSTGRES_TEMPORARY_FORM_STATE_TAKE_ERROR",
    POSTGRES_TEMPORARY_FORM_STATE_CLEANUP_ERROR: "POSTGRES_TEMPORARY_FORM_STATE_CLEANUP_ERROR",
} as const;

export type DatabaseInfraErrorCode = (typeof DATABASE_INFRA_ERROR_CODES)[keyof typeof DATABASE_INFRA_ERROR_CODES];

export const DATABASE_INFRA_ERROR_CODE_DETAILS: Record<DatabaseInfraErrorCode, { message: string; type: ErrorType }> = {
    POSTGRES_DUPLICATE_KEY: { message: "Cheie duplicată în baza de date", type: ERROR_TYPES.DATABASE_ERROR },
    POSTGRES_DUPLICATE_SLUG: { message: "Slug duplicat în baza de date", type: ERROR_TYPES.DATABASE_ERROR },
    POSTGRES_DUPLICATE_CODE: { message: "Cod duplicat în baza de date", type: ERROR_TYPES.DATABASE_ERROR },
    POSTGRES_TEMPORARY_FORM_STATE_CREATE_ERROR: { message: "Eroare la salvarea stării temporare a formularului", type: ERROR_TYPES.DATABASE_ERROR },
    POSTGRES_TEMPORARY_FORM_STATE_TAKE_ERROR: { message: "Eroare la preluarea stării temporare a formularului", type: ERROR_TYPES.DATABASE_ERROR },
    POSTGRES_TEMPORARY_FORM_STATE_CLEANUP_ERROR: {
        message: "Eroare la curățarea stărilor temporare ale formularelor",
        type: ERROR_TYPES.DATABASE_ERROR,
    },
};

export const databaseInfraErr: InfraErrorFactory<DatabaseInfraErrorCode> = createInfraErrorFactory(DATABASE_INFRA_ERROR_CODE_DETAILS);
