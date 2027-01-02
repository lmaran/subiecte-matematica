// From Infrastructure
import { createInfraErrorFactory, type InfraErrorFactory } from "#infrastructure/shared/infra-error.factory.js";

// From Shared
import { ERROR_TYPES, type ErrorType } from "#shared/errors/error-types.js";

export const FILE_UPLOAD_INFRA_ERROR_CODES = {
    FILE_UPLOAD_INITIALIZATION_ERROR: "FILE_UPLOAD_INITIALIZATION_ERROR",
    FILE_UPLOAD_STREAM_PROCESSING_ERROR: "FILE_UPLOAD_STREAM_PROCESSING_ERROR",
} as const;

export type FileUploadInfraErrorCode = (typeof FILE_UPLOAD_INFRA_ERROR_CODES)[keyof typeof FILE_UPLOAD_INFRA_ERROR_CODES];

export const FILE_UPLOAD_INFRA_ERROR_CODE_DETAILS: Record<FileUploadInfraErrorCode, { message: string; type: ErrorType }> = {
    FILE_UPLOAD_INITIALIZATION_ERROR: { message: "Eroare la inițializarea fluxului de upload fișiere", type: ERROR_TYPES.EXTERNAL_API_ERROR },
    FILE_UPLOAD_STREAM_PROCESSING_ERROR: { message: "Eroare la procesarea fluxului de upload fișiere", type: ERROR_TYPES.EXTERNAL_API_ERROR },
};

export const fileUploadInfraErr: InfraErrorFactory<FileUploadInfraErrorCode> = createInfraErrorFactory(FILE_UPLOAD_INFRA_ERROR_CODE_DETAILS);
