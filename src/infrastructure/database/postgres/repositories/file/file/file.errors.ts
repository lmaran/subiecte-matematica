// From Infrastructure
import { createInfraErrorFactory, type InfraErrorFactory } from "#infrastructure/shared/infra-error.factory.js";

// From Shared
import { ERROR_TYPES, type ErrorType } from "#shared/errors/error-types.js";

export const FILES_INFRA_ERROR_CODES = {
    POSTGRES_FILE_ERROR: "POSTGRES_FILE_ERROR",
    POSTGRES_FILE_INVALID_ID: "POSTGRES_FILE_INVALID_ID",
    POSTGRES_FILE_LEGACY_STORAGE_ID_AMBIGUOUS: "POSTGRES_FILE_LEGACY_STORAGE_ID_AMBIGUOUS",
} as const;

export type FilesInfraErrorCode = (typeof FILES_INFRA_ERROR_CODES)[keyof typeof FILES_INFRA_ERROR_CODES];

export const FILES_INFRA_ERROR_CODE_DETAILS: Record<FilesInfraErrorCode, { message: string; type: ErrorType }> = {
    POSTGRES_FILE_ERROR: { message: "Eroare la operația asupra fișierului", type: ERROR_TYPES.DATABASE_ERROR },
    POSTGRES_FILE_INVALID_ID: { message: "ID fișier invalid", type: ERROR_TYPES.VALIDATION_ERROR },
    POSTGRES_FILE_LEGACY_STORAGE_ID_AMBIGUOUS: { message: "Multiple files match the same legacy storage ID.", type: ERROR_TYPES.DATABASE_ERROR },
};

export const filesInfraErr: InfraErrorFactory<FilesInfraErrorCode> = createInfraErrorFactory(FILES_INFRA_ERROR_CODE_DETAILS);
