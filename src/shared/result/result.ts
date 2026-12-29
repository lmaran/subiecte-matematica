//import { type ErrorCode, ERROR_CODES, ErrorCodeDetails } from "./error-codes.js";

// From Shared
import { ERROR_TYPES, ErrorType } from "#shared/errors/error-types.js";

// ============================================================
// Tipuri de bază — nu depind de niciun layer specific
// ============================================================

export type AppError = {
    type: ErrorType;
    code: string; // string generic — fiecare layer își știe tipul exact
    message: string;
    validationErrors?: Record<string, string>;
    details?: string;
    devDetails?: unknown;
};

export type ValidationError = AppError & {
    type: typeof ERROR_TYPES.VALIDATION_ERROR;
    validationErrors: Record<string, string>; // face validationErrors obligatoriu
};

export type Ok<T> = { success: true; data: T };
export type Err<E extends AppError> = { success: false; error: E };

export type Result<T, E extends AppError = AppError> = Ok<T> | Err<E>; // Acel "= AppError" face ca, dacă nu specificăm un tip de eroare, să fie AppError by default

// ============================================================
// Constructori de bază
// ============================================================

export const ok = <T>(value: T): Ok<T> => ({ success: true, data: value });

// OK, dar trebuie sa construim tot obiectul de eroare
export const err = <E extends AppError>(error: E): Err<E> => ({ success: false, error });

// ============================================================
// Type guards
// ============================================================

export const isOk = <T>(r: Result<T>): r is Ok<T> => r.success === true;
export const isErr = <T>(r: Result<T>): r is Err<AppError> => r.success === false;

// Each layer uses its own error constructors instead of a global err(code).

// export const err = (code: string, message?: string, devDetails?: unknown): Err<AppError> => {
//     const codeDetails = ErrorCodeDetails[code];

//     return {
//         success: false,
//         error: {
//             type: codeDetails.type,
//             code,
//             message: message ?? codeDetails.message,
//             devDetails: devDetails,
//         },
//     };
// };

// export const validationErr = (validationErrors: Record<string, string>, message?: string): Err<ValidationError> => ({
//     success: false,
//     error: {
//         type: ERROR_TYPES.VALIDATION_ERROR,
//         code: ERROR_CODES.FORM_VALIDATION_ERROR,
//         message: message ?? ErrorCodeDetails[ERROR_CODES.FORM_VALIDATION_ERROR].message,
//         validationErrors,
//     },
// });

// Exemplu de folosire:
// return validationErr({
//     email: "Email is invalid",
//     password: "Password is too short",
// });

// sau

// return validationErr({
//   validationErrors: {
//     email: 'Email already in use'
//   }
// })

// sau

// return validationErr({
//     validationErrors: {
//         email: "Email already in use",
//     },
//     message: "Registration failed",
// });

// Exemplu de consum (ex: în controller)
// if (!result.ok) {
//     const { error } = result;

//     if (error.type === ERROR_TYPES.VALIDATION_ERROR) {
//         error.validationErrors; // ✅ tipat corect (obligatoriu)
//     }
// }

/*
    Serializează un obiect de tip Error într-un plain object
    Alternativă: https://github.com/sindresorhus/serialize-error
*/
// export const serializeError = (error) => {
//     if (!error || typeof error !== "object") return { message: String(error) };

//     const serialized = {
//         name: error.name,
//         message: error.message,
//         // ...(error.code && { code: error.code }), // optional custom field
//         // ...(error.status && { status: error.status }), // optional HTTP status
//         ...(error.stack && {
//             stack: error.stack.split("\n").map((line) => line.trim()), // line-by-line stack trace
//         }),
//         ...Object.fromEntries(Object.entries(error).filter(([key]) => !["name", "message", "stack", "code", "status"].includes(key))),
//     };

//     return serialized;
// };
