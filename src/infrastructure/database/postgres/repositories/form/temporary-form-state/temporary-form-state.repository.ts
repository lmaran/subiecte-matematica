// From Application
import type { TemporaryFormState } from "#application/form/temporary-form-state/shared/temporary-form-state.type.js";

// From Infrastructure
import { getPostgresPool } from "#infrastructure/database/postgres/postgres.client.js";
import { toUuid } from "#infrastructure/shared/uuid.utils.js";
import { DATABASE_INFRA_ERROR_CODES, databaseInfraErr } from "#infrastructure/database/postgres/database.errors.js";
import { logger } from "#infrastructure/observability/logging/pino/logger.js";

// From Shared
import { ok, type Result } from "#shared/result/result.js";

type TemporaryFormStateInput = TemporaryFormState & {
    id: string;
    secretHash: string;
    path: string;
    userId: string | null;
    expiresAt: Date;
};

type Ownership = Pick<TemporaryFormStateInput, "id" | "secretHash" | "path" | "userId">;

const failureCodes = {
    create: DATABASE_INFRA_ERROR_CODES.POSTGRES_TEMPORARY_FORM_STATE_CREATE_ERROR,
    take: DATABASE_INFRA_ERROR_CODES.POSTGRES_TEMPORARY_FORM_STATE_TAKE_ERROR,
    cleanup: DATABASE_INFRA_ERROR_CODES.POSTGRES_TEMPORARY_FORM_STATE_CLEANUP_ERROR,
} as const;

const failure = (operation: keyof typeof failureCodes, error: unknown): Result<never> => {
    logger.error({ err: error, operation }, "Temporary form state database operation failed");
    return databaseInfraErr(failureCodes[operation], undefined, undefined, error);
};

const create = async (state: TemporaryFormStateInput): Promise<Result<void>> => {
    try {
        await getPostgresPool().query(
            `INSERT INTO subiectematematica.temporary_form_states
                (id, secret_hash, path, user_id, expires_at, form_values, error)
             VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb)`,
            [toUuid(state.id), state.secretHash, state.path, state.userId === null ? null : toUuid(state.userId),
                state.expiresAt, JSON.stringify(state.values), JSON.stringify(state.error)],
        );
        return ok(undefined);
    } catch (error) {
        return failure("create", error);
    }
};

const take = async (ownership: Ownership): Promise<Result<TemporaryFormState | null>> => {
    try {
        const result = await getPostgresPool().query<TemporaryFormState>(
            `DELETE FROM subiectematematica.temporary_form_states
             WHERE id = $1 AND secret_hash = $2 AND path = $3 AND user_id IS NOT DISTINCT FROM $4 AND expires_at > $5
             RETURNING form_values AS "values", error`,
            [toUuid(ownership.id), ownership.secretHash, ownership.path,
                ownership.userId === null ? null : toUuid(ownership.userId), new Date()],
        );
        return ok(result.rows[0] ?? null);
    } catch (error) {
        return failure("take", error);
    }
};

const deleteExpired = async (): Promise<Result<number>> => {
    try {
        const result = await getPostgresPool().query("DELETE FROM subiectematematica.temporary_form_states WHERE expires_at <= $1", [new Date()]);
        if (result.rowCount === null) throw new Error("PostgreSQL did not return a deletion count.");
        return ok(result.rowCount);
    } catch (error) {
        return failure("cleanup", error);
    }
};

export const temporaryFormStateRepository = { create, take, deleteExpired };
