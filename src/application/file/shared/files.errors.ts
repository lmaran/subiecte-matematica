// From Application
import { createAppErrorFactory, type AppErrorFactory } from "#application/shared/app-error.factory.js";

// From Shared
import { ERROR_TYPES, type ErrorType } from "#shared/errors/error-types.js";

export const FILES_ERROR_CODES = {
    FILE_NOT_FOUND: "FILE_NOT_FOUND",
} as const;

export type FilesErrorCode = (typeof FILES_ERROR_CODES)[keyof typeof FILES_ERROR_CODES];

export const FILES_ERROR_CODE_DETAILS: Record<FilesErrorCode, { message: string; type: ErrorType }> = {
    FILE_NOT_FOUND: { message: "Fișierul nu a fost găsit.", type: ERROR_TYPES.NOT_FOUND_ERROR },
};

export const filesAppErr: AppErrorFactory<FilesErrorCode> = createAppErrorFactory(FILES_ERROR_CODE_DETAILS);
