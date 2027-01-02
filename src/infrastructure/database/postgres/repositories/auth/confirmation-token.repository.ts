// From Libraries
import { v7 as uuidv7 } from "uuid";

// From Application
import { CONFIRMATION_TOKEN_TYPES, type NewConfirmationToken, type ConfirmationToken } from "#application/auth/shared/confirmation-token.type.js";
import { USER_STATUSES } from "#application/user/shared/user.type.js";

// From Infrastructure
import { getPostgresPool } from "#infrastructure/database/postgres/postgres.client.js";
import { toUuid } from "#infrastructure/shared/uuid.utils.js";
import { AUTH_INFRA_ERROR_CODES, authInfraErr } from "#infrastructure/database/postgres/repositories/auth/auth.errors.js";

// From Shared
import { ok, type Result } from "#shared/result/result.js";

const columns = `id, user_id AS "userId", identity_id AS "identityId", token_hash AS "tokenHash",
    type, expires_at AS "expiresAt", used_at AS "usedAt", created_at AS "createdAt"`;

export const createOne = async (input: NewConfirmationToken): Promise<Result<ConfirmationToken>> => {
    try {
        const entity: ConfirmationToken = {
            ...input, id: uuidv7(), userId: toUuid(input.userId), identityId: toUuid(input.identityId), createdAt: new Date(),
        };
        await getPostgresPool().query(
            `INSERT INTO subiectematematica.confirmation_tokens (id, user_id, identity_id, token_hash, type, expires_at, used_at, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [entity.id, entity.userId, entity.identityId, entity.tokenHash, entity.type, entity.expiresAt, entity.usedAt, entity.createdAt],
        );
        return ok(entity);
    } catch (error) {
        return authInfraErr(AUTH_INFRA_ERROR_CODES.POSTGRES_CONFIRMATION_TOKEN_CREATE_ONE_ERROR, undefined, undefined, error);
    }
};

export const findOneByTokenHash = async (tokenHash: string): Promise<Result<ConfirmationToken | null>> => {
    try {
        const result = await getPostgresPool().query<ConfirmationToken>(
            `SELECT ${columns} FROM subiectematematica.confirmation_tokens WHERE token_hash = $1 LIMIT 1`, [tokenHash],
        );
        return ok(result.rows[0] ?? null);
    } catch (error) {
        return authInfraErr(AUTH_INFRA_ERROR_CODES.POSTGRES_CONFIRMATION_TOKEN_FIND_ONE_BY_TOKEN_HASH_ERROR, undefined, undefined, error);
    }
};

export const markUsed = async (id: string): Promise<Result<boolean>> => {
    try {
        const result = await getPostgresPool().query(
            "UPDATE subiectematematica.confirmation_tokens SET used_at = $2 WHERE id = $1 AND used_at IS DISTINCT FROM $2",
            [toUuid(id), new Date()],
        );
        if (result.rowCount === null) throw new Error("PostgreSQL did not return an update count.");
        return ok(result.rowCount === 1);
    } catch (error) {
        return authInfraErr(AUTH_INFRA_ERROR_CODES.POSTGRES_CONFIRMATION_TOKEN_MARK_USED_ERROR, undefined, undefined, error);
    }
};

const activateSignup = async (tokenId: string, identityId: string, userId: string): Promise<Result<boolean>> => {
    try {
        const result = await getPostgresPool().query(
            `WITH eligible AS MATERIALIZED (
                SELECT t.id AS token_id, i.id AS identity_id, u.id AS user_id
                FROM subiectematematica.confirmation_tokens t
                JOIN subiectematematica.identities i ON i.id = t.identity_id AND i.user_id = t.user_id
                JOIN subiectematematica.users u ON u.id = t.user_id
                WHERE t.id = $1 AND i.id = $2 AND u.id = $3
                    AND t.type = $4 AND t.used_at IS NULL AND t.expires_at > $5
                    AND u.status IN ($6, $7)
                FOR UPDATE OF t, i, u
            ), activated_user AS (
                UPDATE subiectematematica.users u SET status = $7, modified_at = $5
                FROM eligible e WHERE u.id = e.user_id
                RETURNING u.id
            ), activated_identity AS (
                UPDATE subiectematematica.identities i SET is_active = true, email_verified = true, modified_at = $5
                FROM eligible e JOIN activated_user u ON u.id = e.user_id
                WHERE i.id = e.identity_id
                RETURNING i.id
            ), used_token AS (
                UPDATE subiectematematica.confirmation_tokens t SET used_at = $5
                FROM eligible e JOIN activated_identity i ON i.id = e.identity_id
                WHERE t.id = e.token_id
                RETURNING t.id
            )
            SELECT id FROM used_token`,
            [toUuid(tokenId), toUuid(identityId), toUuid(userId), CONFIRMATION_TOKEN_TYPES.SIGNUP_CONFIRMATION,
                new Date(), USER_STATUSES.PENDING, USER_STATUSES.ACTIVE],
        );
        if (result.rowCount === null) throw new Error("PostgreSQL did not return an activation count.");
        return ok(result.rowCount === 1);
    } catch (error) {
        return authInfraErr(AUTH_INFRA_ERROR_CODES.POSTGRES_SIGNUP_ACTIVATION_ERROR, undefined, undefined, error);
    }
};

const deleteOneByTokenHash = async (tokenHash: string): Promise<Result<boolean>> => {
    try {
        const result = await getPostgresPool().query(
            `DELETE FROM subiectematematica.confirmation_tokens WHERE id = (
                SELECT id FROM subiectematematica.confirmation_tokens WHERE token_hash = $1 LIMIT 1
            )`, [tokenHash],
        );
        if (result.rowCount === null) throw new Error("PostgreSQL did not return a deletion count.");
        return ok(result.rowCount === 1);
    } catch (error) {
        return authInfraErr(AUTH_INFRA_ERROR_CODES.POSTGRES_CONFIRMATION_TOKEN_DELETE_ONE_BY_TOKEN_HASH_ERROR, undefined, undefined, error);
    }
};

export const confirmationTokenRepository = { createOne, findOneByTokenHash, markUsed, activateSignup, deleteOneByTokenHash };
