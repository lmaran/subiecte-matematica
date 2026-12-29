// From Shared
import { err, type AppError, type Err } from "#shared/result/result.js";
import type { ErrorType } from "#shared/errors/error-types.js";

type InfraErrorCodeDetail = { message: string; type: ErrorType };

export type InfraErrorFactory<Code extends string> = (
    code: Code,
    message?: string,
    details?: string,
    devDetails?: unknown,
) => Err<AppError>;

export const createInfraErrorFactory = <Code extends string>(codeDetails: Record<Code, InfraErrorCodeDetail>): InfraErrorFactory<Code> =>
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
