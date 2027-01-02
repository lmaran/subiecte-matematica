// From Shared
import { ERROR_TYPES } from "#shared/errors/error-types.js";
import { AppError } from "#shared/result/result.js";

type NormalizeUnknownErrorOptions = {
    defaultCode?: string;
    defaultMessage?: string;
};

type AppErrorLike = Partial<AppError> & {
    type?: unknown;
    code?: unknown;
    message?: unknown;
    validationErrors?: unknown;
    details?: unknown;
    devDetails?: unknown;
};

const isObjectRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

const isErrorType = (value: unknown): value is AppError["type"] => {
    return typeof value === "string" && Object.values(ERROR_TYPES).includes(value as AppError["type"]);
};

const toValidationErrors = (value: unknown): Record<string, string> | undefined => {
    if (!isObjectRecord(value)) return undefined;

    const entries = Object.entries(value)
        .filter((entry): entry is [string, unknown] => typeof entry[0] === "string")
        .map(([field, message]) => [field, String(message)] as const);

    return entries.length > 0 ? Object.fromEntries(entries) : undefined;
};

const fromErrorInstance = (error: Error, options: Required<NormalizeUnknownErrorOptions>): AppError => {
    return {
        type: ERROR_TYPES.UNEXPECTED_ERROR,
        code: options.defaultCode,
        message: error.message || options.defaultMessage,
        devDetails: {
            name: error.name,
            stack: error.stack,
            cause: isObjectRecord(error) ? error.cause : undefined,
        },
    };
};

const fromAppErrorLike = (value: AppErrorLike, options: Required<NormalizeUnknownErrorOptions>): AppError => {
    const type = isErrorType(value.type) ? value.type : ERROR_TYPES.UNEXPECTED_ERROR;
    const code = typeof value.code === "string" && value.code.length > 0 ? value.code : options.defaultCode;
    const message = typeof value.message === "string" && value.message.length > 0 ? value.message : options.defaultMessage;
    const details = typeof value.details === "string" && value.details.length > 0 ? value.details : undefined;
    const devDetails = value.devDetails;
    const validationErrors = toValidationErrors(value.validationErrors);

    return {
        type,
        code,
        message,
        ...(details ? { details } : {}),
        ...(devDetails !== undefined ? { devDetails } : {}),
        ...(validationErrors ? { validationErrors } : {}),
    };
};

export const normalizeUnknownError = (error: unknown, options?: NormalizeUnknownErrorOptions): AppError => {
    // Required<T> este un utility type predefinit care face exact opusul lui Partial<T>.
    // Mai exact, acesta ia un tip existent T și transformă toate proprietățile sale opționale (marcate cu ?) în proprietăți obligatorii.
    const resolvedOptions: Required<NormalizeUnknownErrorOptions> = {
        defaultCode: options?.defaultCode ?? "UNEXPECTED_ERROR",
        defaultMessage: options?.defaultMessage ?? "A aparut o eroare neasteptata.",
    };

    if (error instanceof Error) {
        return fromErrorInstance(error, resolvedOptions);
    }

    if (isObjectRecord(error)) {
        return fromAppErrorLike(error as AppErrorLike, resolvedOptions);
    }

    return {
        type: ERROR_TYPES.UNEXPECTED_ERROR,
        code: resolvedOptions.defaultCode,
        message: resolvedOptions.defaultMessage,
        devDetails: { received: error },
    };
};
