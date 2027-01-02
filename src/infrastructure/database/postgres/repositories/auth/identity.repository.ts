// From Libraries
import { v7 as uuidv7 } from "uuid";

// From Application
import type { Identity, IdentityProvider, NewIdentity } from "#application/auth/shared/identity.type.js";

// From Infrastructure
import { getPostgresPool } from "#infrastructure/database/postgres/postgres.client.js";
import { isUuidV7, toUuid } from "#infrastructure/shared/uuid.utils.js";
import { AUTH_INFRA_ERROR_CODES, authInfraErr } from "#infrastructure/database/postgres/repositories/auth/auth.errors.js";
import { DATABASE_INFRA_ERROR_CODES, databaseInfraErr } from "#infrastructure/database/postgres/database.errors.js";
import { USER_INFRA_ERROR_CODES, userInfraErr } from "#infrastructure/database/postgres/repositories/user/user/user.errors.js";

// From Shared
import { ok, type Result } from "#shared/result/result.js";

type IdentityRow = Omit<Identity, "passwordHash"> & { passwordHash?: string | null };
export type DeleteIdentityOutcome = "deleted" | "not_found" | "last_active_identity";

const columns = `id, user_id AS "userId", provider, provider_user_id AS "providerUserId", email,
    email_verified AS "emailVerified", is_active AS "isActive", created_at AS "createdAt", modified_at AS "modifiedAt"`;
const normalize = (value: string): string => value.trim().toLowerCase();
const toIdentity = ({ passwordHash, ...identity }: IdentityRow): Identity => ({
    ...identity,
    ...(passwordHash != null ? { passwordHash } : {}),
});
const isProviderConflict = (error: unknown): boolean =>
    error instanceof Error &&
    "code" in error &&
    error.code === "23505" &&
    "constraint" in error &&
    error.constraint === "identities_provider_user_unique";

const createOne = async (input: NewIdentity): Promise<Result<Identity>> => {
    if (!isUuidV7(input.userId)) return userInfraErr(USER_INFRA_ERROR_CODES.POSTGRES_USER_INVALID_ID);
    try {
        const now = new Date();
        const provider = normalize(input.provider);
        const email = normalize(input.email);
        const identity: Identity = {
            ...input,
            id: uuidv7(),
            userId: toUuid(input.userId),
            provider,
            providerUserId: provider === "local" ? email : normalize(input.providerUserId),
            email,
            createdAt: now,
            modifiedAt: now,
        };
        await getPostgresPool().query(
            `INSERT INTO subiectematematica.identities
                (id, user_id, provider, provider_user_id, email, email_verified, password_hash, is_active, created_at, modified_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
            [
                identity.id,
                identity.userId,
                identity.provider,
                identity.providerUserId,
                identity.email,
                identity.emailVerified,
                identity.passwordHash ?? null,
                identity.isActive,
                now,
                now,
            ],
        );
        return ok(identity);
    } catch (error) {
        if (isProviderConflict(error)) return databaseInfraErr(DATABASE_INFRA_ERROR_CODES.POSTGRES_DUPLICATE_KEY, undefined, undefined, error);
        return authInfraErr(AUTH_INFRA_ERROR_CODES.POSTGRES_IDENTITY_CREATE_ERROR, undefined, undefined, error);
    }
};

const find = async (condition: string, values: string[], withPassword: boolean): Promise<Result<Identity | null>> => {
    try {
        const result = await getPostgresPool().query<IdentityRow>(
            `SELECT ${columns}${withPassword ? ', password_hash AS "passwordHash"' : ""} FROM subiectematematica.identities WHERE ${condition} LIMIT 1`,
            values,
        );
        return ok(result.rows[0] ? toIdentity(result.rows[0]) : null);
    } catch (error) {
        return authInfraErr(AUTH_INFRA_ERROR_CODES.POSTGRES_IDENTITY_FIND_ERROR, undefined, undefined, error);
    }
};

const findByProvider = async (provider: IdentityProvider, providerUserId: string, withPassword: boolean): Promise<Result<Identity | null>> => {
    try {
        return await find("provider = $1 AND provider_user_id = $2", [normalize(provider), normalize(providerUserId)], withPassword);
    } catch (error) {
        return authInfraErr(AUTH_INFRA_ERROR_CODES.POSTGRES_IDENTITY_FIND_ERROR, undefined, undefined, error);
    }
};

const findOneByProviderUserId = async (provider: IdentityProvider, providerUserId: string): Promise<Result<Identity | null>> =>
    findByProvider(provider, providerUserId, false);

const findOneWithPasswordByProviderUserId = async (provider: IdentityProvider, providerUserId: string): Promise<Result<Identity | null>> =>
    findByProvider(provider, providerUserId, true);

const findOneById = async (id: string): Promise<Result<Identity | null>> => {
    if (!isUuidV7(id)) return authInfraErr(AUTH_INFRA_ERROR_CODES.POSTGRES_IDENTITY_INVALID_ID);
    return find("id = $1", [toUuid(id)], false);
};

const findOneByIdWithPassword = async (id: string): Promise<Result<Identity | null>> => {
    if (!isUuidV7(id)) return authInfraErr(AUTH_INFRA_ERROR_CODES.POSTGRES_IDENTITY_INVALID_ID);
    return find("id = $1", [toUuid(id)], true);
};

const findManyByUserId = async (userId: string): Promise<Result<Identity[]>> => {
    if (!isUuidV7(userId)) return userInfraErr(USER_INFRA_ERROR_CODES.POSTGRES_USER_INVALID_ID);
    try {
        const result = await getPostgresPool().query<IdentityRow>(
            `SELECT ${columns} FROM subiectematematica.identities WHERE user_id = $1 ORDER BY created_at ASC`,
            [toUuid(userId)],
        );
        return ok(result.rows.map(toIdentity));
    } catch (error) {
        return authInfraErr(AUTH_INFRA_ERROR_CODES.POSTGRES_IDENTITY_FIND_ERROR, undefined, undefined, error);
    }
};

const updateIdentity = async (identityId: string, userId: string, set: string, values: unknown[], localOnly: boolean): Promise<Result<boolean>> => {
    if (!isUuidV7(identityId)) return authInfraErr(AUTH_INFRA_ERROR_CODES.POSTGRES_IDENTITY_INVALID_ID);
    if (!isUuidV7(userId)) return userInfraErr(USER_INFRA_ERROR_CODES.POSTGRES_USER_INVALID_ID);
    try {
        const result = await getPostgresPool().query(
            `UPDATE subiectematematica.identities SET ${set} WHERE id = $1 AND user_id = $2${localOnly ? " AND provider = 'local'" : ""}`,
            [toUuid(identityId), toUuid(userId), ...values],
        );
        if (result.rowCount === null) throw new Error("PostgreSQL did not return an update count.");
        return ok(result.rowCount === 1);
    } catch (error) {
        if (isProviderConflict(error)) return databaseInfraErr(DATABASE_INFRA_ERROR_CODES.POSTGRES_DUPLICATE_KEY, undefined, undefined, error);
        return authInfraErr(AUTH_INFRA_ERROR_CODES.POSTGRES_IDENTITY_UPDATE_ERROR, undefined, undefined, error);
    }
};

const updatePasswordHash = async (identityId: string, userId: string, passwordHash: string): Promise<Result<boolean>> =>
    updateIdentity(identityId, userId, "password_hash = $3, modified_at = $4", [passwordHash, new Date()], true);

const updateLocalEmail = async (identityId: string, userId: string, email: string): Promise<Result<boolean>> =>
    updateIdentity(
        identityId,
        userId,
        "email = $3, provider_user_id = $3, email_verified = false, modified_at = $4",
        [normalize(email), new Date()],
        true,
    );

const activateById = async (identityId: string, userId: string): Promise<Result<boolean>> =>
    updateIdentity(identityId, userId, "is_active = true, email_verified = true, modified_at = $3", [new Date()], false);

const deleteByIdForUser = async (identityId: string, userId: string): Promise<Result<DeleteIdentityOutcome>> => {
    if (!isUuidV7(identityId)) return authInfraErr(AUTH_INFRA_ERROR_CODES.POSTGRES_IDENTITY_INVALID_ID);
    if (!isUuidV7(userId)) return userInfraErr(USER_INFRA_ERROR_CODES.POSTGRES_USER_INVALID_ID);
    try {
        const client = await getPostgresPool().connect();
        try {
            await client.query("BEGIN");
            const identities = await client.query<{ id: string; isActive: boolean }>(
                `SELECT id, is_active AS "isActive" FROM subiectematematica.identities WHERE user_id = $1 ORDER BY id FOR UPDATE`,
                [toUuid(userId)],
            );
            const identity = identities.rows.find((row) => row.id === toUuid(identityId));
            let outcome: DeleteIdentityOutcome;
            if (!identity) outcome = "not_found";
            else if (identity.isActive && identities.rows.filter((row) => row.isActive).length <= 1) outcome = "last_active_identity";
            else {
                const result = await client.query("DELETE FROM subiectematematica.identities WHERE id = $1 AND user_id = $2", [
                    toUuid(identityId),
                    toUuid(userId),
                ]);
                if (result.rowCount === null) throw new Error("PostgreSQL did not return a deletion count.");
                outcome = result.rowCount === 1 ? "deleted" : "not_found";
            }
            await client.query("COMMIT");
            return ok(outcome);
        } catch (error) {
            await client.query("ROLLBACK");
            throw error;
        } finally {
            client.release();
        }
    } catch (error) {
        return authInfraErr(AUTH_INFRA_ERROR_CODES.POSTGRES_IDENTITY_DELETE_ERROR, undefined, undefined, error);
    }
};

export const identityRepository = {
    createOne,
    findOneByProviderUserId,
    findOneWithPasswordByProviderUserId,
    findOneById,
    findOneByIdWithPassword,
    findManyByUserId,
    updatePasswordHash,
    updateLocalEmail,
    activateById,
    deleteByIdForUser,
};
