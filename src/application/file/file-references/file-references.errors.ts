// From Application
import { createAppErrorFactory, type AppErrorFactory } from "#application/shared/app-error.factory.js";

// From Shared
import { ERROR_TYPES, type ErrorType } from "#shared/errors/error-types.js";

export const FILE_REFERENCES_ERROR_CODES = {
    MARKDOWN_FILE_URL_INVALID: "MARKDOWN_FILE_URL_INVALID",
    MARKDOWN_FILE_REFERENCE_NOT_FOUND: "MARKDOWN_FILE_REFERENCE_NOT_FOUND",
} as const;

export type FileReferencesErrorCode = (typeof FILE_REFERENCES_ERROR_CODES)[keyof typeof FILE_REFERENCES_ERROR_CODES];

export const FILE_REFERENCES_ERROR_CODE_DETAILS: Record<FileReferencesErrorCode, { message: string; type: ErrorType }> = {
    MARKDOWN_FILE_URL_INVALID: {
        message: "Markdown-ul contine URL-uri Docupedia invalide pentru fisiere.",
        type: ERROR_TYPES.VALIDATION_ERROR,
    },
    MARKDOWN_FILE_REFERENCE_NOT_FOUND: {
        message: "Markdown-ul face referinta la fisiere inexistente sau neautorizate in organizatia curenta.",
        type: ERROR_TYPES.VALIDATION_ERROR,
    },
};

export const fileReferencesAppErr: AppErrorFactory<FileReferencesErrorCode> = createAppErrorFactory(FILE_REFERENCES_ERROR_CODE_DETAILS);
