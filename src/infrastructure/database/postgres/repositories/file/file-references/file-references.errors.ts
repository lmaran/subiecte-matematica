// From Infrastructure
import { createInfraErrorFactory, type InfraErrorFactory } from "#infrastructure/shared/infra-error.factory.js";

// From Shared
import { ERROR_TYPES, type ErrorType } from "#shared/errors/error-types.js";

export const FILE_REFERENCES_INFRA_ERROR_CODES = {
    POSTGRES_FILE_REFERENCE_ERROR: "POSTGRES_FILE_REFERENCE_ERROR",
    POSTGRES_FILE_REFERENCE_INVALID_ID: "POSTGRES_FILE_REFERENCE_INVALID_ID",
} as const;

export type FileReferencesInfraErrorCode = (typeof FILE_REFERENCES_INFRA_ERROR_CODES)[keyof typeof FILE_REFERENCES_INFRA_ERROR_CODES];

export const FILE_REFERENCES_INFRA_ERROR_CODE_DETAILS: Record<FileReferencesInfraErrorCode, { message: string; type: ErrorType }> = {
    POSTGRES_FILE_REFERENCE_ERROR: { message: "Eroare la operația asupra referinței de fișier", type: ERROR_TYPES.DATABASE_ERROR },
    POSTGRES_FILE_REFERENCE_INVALID_ID: { message: "ID invalid pentru referința de fișier", type: ERROR_TYPES.VALIDATION_ERROR },
};

export const fileReferencesInfraErr: InfraErrorFactory<FileReferencesInfraErrorCode> = createInfraErrorFactory(FILE_REFERENCES_INFRA_ERROR_CODE_DETAILS);
