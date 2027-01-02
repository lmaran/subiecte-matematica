// From Shared
import { err, type AppError, type Err } from "#shared/result/result.js";
import type { ErrorType } from "#shared/errors/error-types.js";

type AppErrorCodeDetail = { message: string; type: ErrorType };

export type AppErrorFactory<Code extends string> = (
    code: Code,
    message?: string,
    details?: string,
    devDetails?: unknown,
) => Err<AppError>;

export const createAppErrorFactory = <Code extends string>(codeDetails: Record<Code, AppErrorCodeDetail>): AppErrorFactory<Code> =>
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
