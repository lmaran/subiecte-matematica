// From Libraries
import { v7 as uuidv7 } from "uuid";

// From Application
import type { NewSession, Session } from "#application/auth/shared/session.type.js";

// From Infrastructure
import { getPostgresPool } from "#infrastructure/database/postgres/postgres.client.js";
import { toUuid } from "#infrastructure/shared/uuid.utils.js";
import { AUTH_INFRA_ERROR_CODES, authInfraErr } from "#infrastructure/database/postgres/repositories/auth/auth.errors.js";

// From Shared
import { ok, type Result } from "#shared/result/result.js";

type SessionRow = Omit<Session, "identityId" | "userAgent" | "ipAddress"> & {
    identityId: string | null;
    userAgent: string | null;
    ipAddress: string | null;
};

const columns = `id, refresh_token_hash AS "refreshTokenHash", user_id AS "userId",
    identity_id AS "identityId", device_id AS "deviceId", user_agent AS "userAgent",
    ip_address AS "ipAddress", expires_at AS "expiresAt", created_at AS "createdAt"`;

const toSession = (row: SessionRow): Session => {
    const { identityId, userAgent, ipAddress, ...rest } = row;
    return {
        ...rest,
        ...(identityId !== null ? { identityId } : {}),
        ...(userAgent !== null ? { userAgent } : {}),
        ...(ipAddress !== null ? { ipAddress } : {}),
    };
};

export const createOne = async (input: NewSession): Promise<Result<Session>> => {
    try {
        const entity: Session = {
            ...input,
            id: uuidv7(),
            userId: toUuid(input.userId),
            ...(input.identityId !== undefined ? { identityId: toUuid(input.identityId) } : {}),
            createdAt: new Date(),
        };
        await getPostgresPool().query(
            `INSERT INTO subiectematematica.sessions
                (id, refresh_token_hash, user_id, identity_id, device_id, user_agent, ip_address, expires_at, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
            [entity.id, entity.refreshTokenHash, entity.userId, entity.identityId ?? null, entity.deviceId,
                entity.userAgent ?? null, entity.ipAddress ?? null, entity.expiresAt, entity.createdAt],
        );
        return ok(entity);
    } catch (error) {
        return authInfraErr(AUTH_INFRA_ERROR_CODES.POSTGRES_SESSION_CREATE_ONE_ERROR, undefined, undefined, error);
    }
};

export const findOneByTokenHash = async (tokenHash: string): Promise<Result<Session | null>> => {
    try {
        const result = await getPostgresPool().query<SessionRow>(
            `SELECT ${columns} FROM subiectematematica.sessions WHERE refresh_token_hash = $1 LIMIT 1`, [tokenHash],
        );
        return ok(result.rows[0] ? toSession(result.rows[0]) : null);
    } catch (error) {
        return authInfraErr(AUTH_INFRA_ERROR_CODES.POSTGRES_SESSION_FIND_ONE_BY_TOKEN_HASH_ERROR, undefined, undefined, error);
    }
};

export const findAllByUserId = async (userId: string): Promise<Result<Session[] | null>> => {
    try {
        const result = await getPostgresPool().query<SessionRow>(
            `SELECT ${columns} FROM subiectematematica.sessions WHERE user_id = $1 ORDER BY created_at DESC`, [toUuid(userId)],
        );
        return ok(result.rows.length ? result.rows.map(toSession) : null);
    } catch (error) {
        return authInfraErr(AUTH_INFRA_ERROR_CODES.POSTGRES_SESSION_FIND_ALL_BY_USER_ID_ERROR, undefined, undefined, error);
    }
};

const deleteOneByTokenHash = async (tokenHash: string): Promise<Result<boolean>> => {
    try {
        const result = await getPostgresPool().query(
            `DELETE FROM subiectematematica.sessions WHERE id = (
                SELECT id FROM subiectematematica.sessions WHERE refresh_token_hash = $1 LIMIT 1
            )`, [tokenHash],
        );
        if (result.rowCount === null) throw new Error("PostgreSQL did not return a deletion count.");
        return ok(result.rowCount === 1);
    } catch (error) {
        return authInfraErr(AUTH_INFRA_ERROR_CODES.POSTGRES_SESSION_DELETE_ONE_BY_TOKEN_HASH_ERROR, undefined, undefined, error);
    }
};

const deleteAllByUserId = async (userId: string): Promise<Result<boolean>> => {
    try {
        const result = await getPostgresPool().query("DELETE FROM subiectematematica.sessions WHERE user_id = $1", [toUuid(userId)]);
        if (result.rowCount === null) throw new Error("PostgreSQL did not return a deletion count.");
        return ok(result.rowCount > 0);
    } catch (error) {
        return authInfraErr(AUTH_INFRA_ERROR_CODES.POSTGRES_SESSION_DELETE_ALL_BY_USER_ID_ERROR, undefined, undefined, error);
    }
};

const deleteAllExpired = async (): Promise<Result<boolean>> => {
    try {
        const result = await getPostgresPool().query("DELETE FROM subiectematematica.sessions WHERE expires_at < $1", [new Date()]);
        if (result.rowCount === null) throw new Error("PostgreSQL did not return a deletion count.");
        return ok(result.rowCount > 0);
    } catch (error) {
        return authInfraErr(AUTH_INFRA_ERROR_CODES.POSTGRES_SESSION_DELETE_ALL_EXPIRED_ERROR, undefined, undefined, error);
    }
};

export const refreshTokenRepository = { createOne, findOneByTokenHash, deleteOneByTokenHash, deleteAllByUserId, deleteAllExpired };
