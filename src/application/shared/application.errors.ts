// From Application
import { createAppErrorFactory, type AppErrorFactory } from "#application/shared/app-error.factory.js";

// From Shared
import { ERROR_TYPES, type ErrorType } from "#shared/errors/error-types.js";
import { err, type Err, type ValidationError } from "#shared/result/result.js";

export const APPLICATION_ERROR_CODES = {
    PAGE_INVALID: "PAGE_INVALID",
    PAGE_SIZE_INVALID: "PAGE_SIZE_INVALID",
    SEARCH_INVALID: "SEARCH_INVALID",
    STATUS_FILTER_INVALID: "STATUS_FILTER_INVALID",
    SORT_INVALID: "SORT_INVALID",
    AUTHOR_FILTER_INVALID: "AUTHOR_FILTER_INVALID",
    FORM_VALIDATION_ERROR: "FORM_VALIDATION_ERROR",
    INVALID_INPUT: "INVALID_INPUT",
} as const;

export type ApplicationErrorCode = (typeof APPLICATION_ERROR_CODES)[keyof typeof APPLICATION_ERROR_CODES];

export const APPLICATION_ERROR_CODE_DETAILS: Record<ApplicationErrorCode, { message: string; type: ErrorType }> = {
    PAGE_INVALID: { message: "Pagina trebuie să fie un număr întreg de minim 1", type: ERROR_TYPES.VALIDATION_ERROR },
    PAGE_SIZE_INVALID: { message: "Dimensiunea paginii trebuie să fie un număr întreg între 1 și 100", type: ERROR_TYPES.VALIDATION_ERROR },
    SEARCH_INVALID: { message: "Filtrul de căutare este invalid", type: ERROR_TYPES.VALIDATION_ERROR },
    STATUS_FILTER_INVALID: { message: "Filtrul de status este invalid", type: ERROR_TYPES.VALIDATION_ERROR },
    SORT_INVALID: { message: "Sortarea trebuie să fie created-desc/created-asc/author", type: ERROR_TYPES.VALIDATION_ERROR },
    AUTHOR_FILTER_INVALID: { message: "Autorul trebuie să fie un text de maxim 80 de caractere", type: ERROR_TYPES.VALIDATION_ERROR },
    FORM_VALIDATION_ERROR: { message: "Cererea are câmpuri invalide", type: ERROR_TYPES.VALIDATION_ERROR },
    INVALID_INPUT: { message: "Input invalid", type: ERROR_TYPES.VALIDATION_ERROR },
};

export const appErr: AppErrorFactory<ApplicationErrorCode> = createAppErrorFactory(APPLICATION_ERROR_CODE_DETAILS);

export const validationErr = (validationErrors: Record<string, string>, message?: string): Err<ValidationError> =>
    err({
        type: ERROR_TYPES.VALIDATION_ERROR,
        code: APPLICATION_ERROR_CODES.FORM_VALIDATION_ERROR,
        message: message ?? APPLICATION_ERROR_CODE_DETAILS.FORM_VALIDATION_ERROR.message,
        validationErrors,
    });
