// From Libraries
import { createHash, randomBytes } from "node:crypto";
import { v7 as uuidv7, validate as validateUuid, version as uuidVersion } from "uuid";

// From Application
import type { FormValue, FormValues, TemporaryFormState } from "#application/form/temporary-form-state/shared/temporary-form-state.type.js";

// From Infrastructure
import { temporaryFormStateRepository } from "#infrastructure/database/postgres/repositories/form/temporary-form-state/temporary-form-state.repository.js";

// From Shared
import { ERROR_TYPES } from "#shared/errors/error-types.js";
import { err, ok, type AppError, type Result } from "#shared/result/result.js";

const LIFETIME_MS = 5 * 60 * 1000;
const sensitiveKey = /password|passwd|passphrase|token|secret|credential|authorization|csrf|recaptcha|apikey|privatekey/i;

const safeValue = (value: unknown, seen: Set<object>): value is FormValue => {
    if (value === null || typeof value === "string" || typeof value === "boolean") return true;
    if (typeof value === "number") return Number.isFinite(value);
    if (typeof value !== "object" || seen.has(value)) return false;
    if (!Array.isArray(value) && Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null) return false;
    seen.add(value);
    const safe = Array.isArray(value)
        ? Array.from(value).every((item) => safeValue(item, seen)) && Object.keys(value).every((key) => /^(0|[1-9]\d*)$/.test(key))
        : Object.entries(value).every(([key, item]) => !sensitiveKey.test(key.replace(/[^a-z0-9]/gi, "")) && safeValue(item, seen));
    seen.delete(value);
    return safe;
};

export const invalidTemporaryFormState = (): AppError => ({
    type: ERROR_TYPES.UNEXPECTED_ERROR,
    code: "INVALID_TEMPORARY_FORM_STATE",
    message: "Invalid temporary form state.",
});

export const createTemporaryFormStateUseCase = async (input: {
    values: FormValues;
    error: AppError;
    path: string;
    userId: string | null;
}): Promise<Result<{ id: string; secret: string; maxAge: number }>> => {
    if (!input.values || Array.isArray(input.values) || !safeValue(input.values, new Set())) {
        return err(invalidTemporaryFormState());
    }

    const id = uuidv7();
    const secret = randomBytes(32).toString("hex");
    const { type, code, message, validationErrors, details } = input.error;
    const error = {
        type,
        code,
        message,
        ...(validationErrors !== undefined && { validationErrors: { ...validationErrors } }),
        ...(details !== undefined && { details }),
    };
    const result = await temporaryFormStateRepository.create({
        id,
        secretHash: createHash("sha256").update(secret).digest("hex"),
        path: input.path,
        userId: input.userId,
        expiresAt: new Date(Date.now() + LIFETIME_MS),
        values: input.values,
        error,
    });
    if (!result.success) return result;
    return ok({ id, secret, maxAge: LIFETIME_MS });
};

export const takeTemporaryFormStateUseCase = async (input: {
    id: string;
    secret: string;
    path: string;
    userId: string | null;
}): Promise<Result<TemporaryFormState | null>> => {
    if (!validateUuid(input.id) || uuidVersion(input.id) !== 7 || !/^[a-f0-9]{64}$/.test(input.secret)) return ok(null);
    return temporaryFormStateRepository.take({
        id: input.id,
        secretHash: createHash("sha256").update(input.secret).digest("hex"),
        path: input.path,
        userId: input.userId,
    });
};
