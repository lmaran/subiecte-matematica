// From Web
import { HTTP_CODES, HttpCode } from "#web/shared/errors/http-codes.js";

// From Shared
import { ERROR_TYPES, ErrorType } from "#shared/errors/error-types.js";

export type ErrorTypeDetail = {
    httpCode: HttpCode;
    isOperational: boolean;
    isRecoverable: boolean;
};

export const ErrorTypeDetails: Record<ErrorType, ErrorTypeDetail> = {
    // 4xx (client errors)
    [ERROR_TYPES.VALIDATION_ERROR]: {
        httpCode: HTTP_CODES.BAD_REQUEST, // 400
        isOperational: true,
        isRecoverable: true, // Este recuperabil pentru că utilizatorul poate corecta datele și încerca din nou
    },

    [ERROR_TYPES.AUTHENTICATION_ERROR]: {
        httpCode: HTTP_CODES.UNAUTHORIZED, // 401
        isOperational: true,
        isRecoverable: true, // Este recuperabil pentru că utilizatorul poate reautentifica (de exemplu, dacă token-ul de acces a expirat)
    },

    [ERROR_TYPES.AUTHORIZATION_ERROR]: {
        httpCode: HTTP_CODES.FORBIDDEN, // 403
        isOperational: true,
        isRecoverable: false, // Nu este recuperabil pentru că utilizatorul nu are permisiunile necesare
    },

    [ERROR_TYPES.SECURITY_ERROR]: {
        httpCode: HTTP_CODES.FORBIDDEN, // 403
        isOperational: true,
        isRecoverable: false, // Nu este recuperabil pentru că ar putea fi un atac sau o încercare de acces neautorizat (ex: reCAPTCHA cu scor prea mic)
    },

    [ERROR_TYPES.NOT_FOUND_ERROR]: {
        httpCode: HTTP_CODES.NOT_FOUND, // 404
        isOperational: true,
        isRecoverable: false, // Nu este recuperabil pentru că resursa nu există
    },

    [ERROR_TYPES.REQUEST_TIMEOUT_ERROR]: {
        httpCode: HTTP_CODES.REQUEST_TIMEOUT, // 408
        isOperational: true,
        isRecoverable: true, // Este recuperabil pentru că problema a fost temporară și clientul poate încerca din nou
    },

    [ERROR_TYPES.CONFLICT_ERROR]: {
        httpCode: HTTP_CODES.CONFLICT, // 409
        isOperational: true,
        isRecoverable: true, // Este recuperabil pentru că utilizatorul poate încerca din nou după ce rezolvă conflictul (de exemplu, reîncarcă resursa și aplică modificările din nou)
    },

    [ERROR_TYPES.GONE_ERROR]: {
        httpCode: HTTP_CODES.GONE, // 410
        isOperational: true,
        isRecoverable: false, // Nu este recuperabil pentru că resursa nu mai există
    },

    [ERROR_TYPES.PRECONDITION_FAILED_ERROR]: {
        httpCode: HTTP_CODES.PRECONDITION_FAILED, // 412
        isOperational: true,
        isRecoverable: true, // Este recuperabil pentru că utilizatorul poate reîncărca resursa și încerca din nou cu condițiile corecte
    },

    [ERROR_TYPES.RATE_LIMIT_ERROR]: {
        httpCode: HTTP_CODES.TOO_MANY_REQUESTS, // 429
        isOperational: true,
        isRecoverable: true, // Este recuperabil pentru că utilizatorul poate încerca din nou după ce așteaptă perioada de cooldown
    },

    // 5xx (server errors)
    [ERROR_TYPES.DATABASE_ERROR]: {
        httpCode: HTTP_CODES.INTERNAL_SERVER_ERROR, // 500
        isOperational: true,
        isRecoverable: false, // Nu este recuperabil pentru că este o problemă internă a serverului care necesită intervenție din partea echipei de dezvoltare
    },

    [ERROR_TYPES.EXTERNAL_API_ERROR]: {
        httpCode: HTTP_CODES.BAD_GATEWAY, // 502
        isOperational: true,
        isRecoverable: false, // Nu este recuperabil pentru că este o problemă cu un serviciu extern care necesită intervenție din partea echipei de dezvoltare sau a furnizorului serviciului
    },

    [ERROR_TYPES.UNEXPECTED_ERROR]: {
        httpCode: HTTP_CODES.INTERNAL_SERVER_ERROR, // 500
        isOperational: false,
        isRecoverable: false, // Nu este recuperabil pentru că este o eroare neașteptată care poate indica o problemă gravă în cod și necesită investigație și remediere de către echipa de dezvoltare
    },
};

export const getHttpCode = (errorType: ErrorType): HttpCode => {
    return ErrorTypeDetails[errorType]?.httpCode ?? HTTP_CODES.INTERNAL_SERVER_ERROR;
};

export const isOperationalError = (errorType: ErrorType): boolean => {
    return ErrorTypeDetails[errorType]?.isOperational ?? false;
};

export const isRecoverableError = (errorType: ErrorType): boolean => {
    return ErrorTypeDetails[errorType]?.isRecoverable ?? false;
};
