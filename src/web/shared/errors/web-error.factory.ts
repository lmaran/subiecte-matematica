// From Shared
import { err, type AppError, type Err } from "#shared/result/result.js";
import type { ErrorType } from "#shared/errors/error-types.js";

export type WebErrorCodeDetail = { message: string; type: ErrorType };

export type WebErrorFactory<Code extends string> = (
    code: Code,
    message?: string,
    details?: string,
    devDetails?: unknown,
) => Err<AppError>;

export const createWebErrorFactory = <Code extends string>(codeDetails: Record<Code, WebErrorCodeDetail>): WebErrorFactory<Code> =>
    (code, message, details, devDetails) => {
        const detail = codeDetails[code];
        return err({
            type: detail.type,
            code,
            message: message ?? detail.message,
            ...(details !== undefined && { details }),
            ...(devDetails !== undefined && { devDetails }),
        });
    };
