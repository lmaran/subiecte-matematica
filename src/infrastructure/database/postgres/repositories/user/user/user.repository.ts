// From Libraries
import { v7 as uuidv7 } from "uuid";

// From Application
import { normalizeUserEmail } from "#application/user/shared/normalize-user-email.helper.js";
import type { NewUser, User, UserId } from "#application/user/shared/user.type.js";

// From Infrastructure
import { getPostgresPool } from "#infrastructure/database/postgres/postgres.client.js";
import { validatePagination } from "#infrastructure/database/postgres/repositories/shared/pagination.js";
import { isUuidV7, toUuid } from "#infrastructure/shared/uuid.utils.js";
import { DATABASE_INFRA_ERROR_CODES, databaseInfraErr } from "#infrastructure/database/postgres/database.errors.js";
import { USER_INFRA_ERROR_CODES, userInfraErr } from "#infrastructure/database/postgres/repositories/user/user/user.errors.js";

// From Shared
import { ok, type Result } from "#shared/result/result.js";

export type UpdateUserPersistenceInput = Partial<Pick<User, "firstName" | "lastName" | "primaryEmail" | "status">>;

export type FindUsersPersistenceFilter = {
    ids?: string[];
    firstName?: string;
    lastName?: string;
    primaryEmail?: string;
    status?: User["status"];
    createdAfter?: Date;
    createdBefore?: Date;
};

export type FindUsersPersistenceOptions = {
    limit?: number;
    skip?: number;
    sort?: { createdAt?: "asc" | "desc"; modifiedAt?: "asc" | "desc"; firstName?: "asc" | "desc" };
};

export type FindUsersPersistenceResult = { users: User[]; total: number; limit: number; skip: number };

const columns = `id, first_name AS "firstName", last_name AS "lastName", primary_email AS "primaryEmail",
    status, created_at AS "createdAt", modified_at AS "modifiedAt"`;

const buildFilter = (filter: FindUsersPersistenceFilter): { sql: string; values: unknown[] } => {
    const conditions: string[] = [];
    const values: unknown[] = [];
    const add = (value: unknown, condition: (parameter: string) => string): void => {
        values.push(value);
        conditions.push(condition(`$${values.length}`));
    };
    if (filter.ids !== undefined) add(filter.ids.map(toUuid), (p) => `id = ANY(${p}::uuid[])`);
    if (filter.firstName) add(filter.firstName, (p) => `strpos(lower(first_name), lower(${p})) > 0`);
    if (filter.lastName) add(filter.lastName, (p) => `strpos(lower(last_name), lower(${p})) > 0`);
    if (filter.primaryEmail) add(normalizeUserEmail(filter.primaryEmail), (p) => `primary_email = ${p}`);
    if (filter.status) add(filter.status, (p) => `status = ${p}`);
    if (filter.createdAfter) add(filter.createdAfter, (p) => `created_at >= ${p}`);
    if (filter.createdBefore) add(filter.createdBefore, (p) => `created_at <= ${p}`);
    return { sql: conditions.length ? `WHERE ${conditions.join(" AND ")}` : "", values };
};

const isEmailConflict = (error: unknown): boolean => error instanceof Error && "code" in error && error.code === "23505" &&
    "constraint" in error && error.constraint === "users_primary_email_unique";

const createOne = async (input: NewUser): Promise<Result<User>> => {
    try {
        const now = new Date();
        const user: User = { ...input, id: uuidv7(), primaryEmail: normalizeUserEmail(input.primaryEmail), createdAt: now, modifiedAt: now };
        await getPostgresPool().query(
            `INSERT INTO subiectematematica.users (id, first_name, last_name, primary_email, status, created_at, modified_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [user.id, user.firstName, user.lastName, user.primaryEmail, user.status, now, now],
        );
        return ok(user);
    } catch (error) {
        if (isEmailConflict(error)) return databaseInfraErr(DATABASE_INFRA_ERROR_CODES.POSTGRES_DUPLICATE_KEY, undefined, undefined, error);
        return userInfraErr(USER_INFRA_ERROR_CODES.POSTGRES_USER_CREATE_ONE_ERROR, undefined, undefined, error);
    }
};

const findOne = async (filter: FindUsersPersistenceFilter): Promise<Result<User | null>> => {
    try {
        const { sql, values } = buildFilter(filter);
        const result = await getPostgresPool().query<User>(`SELECT ${columns} FROM subiectematematica.users ${sql} LIMIT 1`, values);
        return ok(result.rows[0] ?? null);
    } catch (error) {
        return userInfraErr(USER_INFRA_ERROR_CODES.POSTGRES_USER_FIND_ONE_ERROR, undefined, undefined, error);
    }
};

const findOneById = async (id: UserId): Promise<Result<User | null>> => {
    if (!isUuidV7(id)) return userInfraErr(USER_INFRA_ERROR_CODES.POSTGRES_USER_INVALID_ID);
    return findOne({ ids: [id] });
};

const findOneByPrimaryEmail = async (primaryEmail: string): Promise<Result<User | null>> => {
    try {
        const result = await getPostgresPool().query<User>(`SELECT ${columns} FROM subiectematematica.users WHERE primary_email = $1 LIMIT 1`, [primaryEmail]);
        return ok(result.rows[0] ?? null);
    } catch (error) {
        return userInfraErr(USER_INFRA_ERROR_CODES.POSTGRES_USER_FIND_ONE_ERROR, undefined, undefined, error);
    }
};

const findMany = async (
    filter: FindUsersPersistenceFilter = {},
    options: FindUsersPersistenceOptions = {},
): Promise<Result<FindUsersPersistenceResult>> => {
    try {
        validatePagination(options);
        const { sql, values } = buildFilter(filter);
        const sortFields = { createdAt: "created_at", modifiedAt: "modified_at", firstName: "first_name" } as const;
        const sorts = Object.entries(options.sort ?? {}).map(([key, direction]) => {
            if (!Object.hasOwn(sortFields, key) || (direction !== "asc" && direction !== "desc")) throw new TypeError("Invalid user sort.");
            return `${sortFields[key as keyof typeof sortFields]} ${direction.toUpperCase()}`;
        });
        sorts.push("id ASC");
        const order = `ORDER BY ${sorts.join(", ")}`;
        const paginationValues = [...values];
        let pagination = "";
        if (options.limit !== undefined) {
            paginationValues.push(options.limit);
            pagination += ` LIMIT $${paginationValues.length}`;
        }
        if (options.skip !== undefined) {
            paginationValues.push(options.skip);
            pagination += ` OFFSET $${paginationValues.length}`;
        }
        const users = await getPostgresPool().query<User>(`SELECT ${columns} FROM subiectematematica.users ${sql} ${order}${pagination}`, paginationValues);
        const count = await getPostgresPool().query<{ count: string }>(`SELECT count(*)::text AS count FROM subiectematematica.users ${sql}`, values);
        if (!count.rows[0]) throw new Error("PostgreSQL did not return a user count.");
        return ok({ users: users.rows, total: Number(count.rows[0].count), limit: options.limit ?? 0, skip: options.skip ?? 0 });
    } catch (error) {
        return userInfraErr(USER_INFRA_ERROR_CODES.POSTGRES_USER_FIND_MANY_ERROR, undefined, undefined, error);
    }
};

const updateOne = async (filter: FindUsersPersistenceFilter, update: UpdateUserPersistenceInput): Promise<Result<boolean>> => {
    try {
        const { sql, values } = buildFilter(filter);
        const fields: string[] = [];
        const add = (column: string, value: unknown): void => {
            values.push(value);
            fields.push(`${column} = $${values.length}`);
        };
        if (update.firstName !== undefined) add("first_name", update.firstName);
        if (update.lastName !== undefined) add("last_name", update.lastName);
        if (update.primaryEmail !== undefined) add("primary_email", normalizeUserEmail(update.primaryEmail));
        if (update.status !== undefined) add("status", update.status);
        add("modified_at", new Date());
        const result = await getPostgresPool().query(
            `UPDATE subiectematematica.users SET ${fields.join(", ")} WHERE id = (SELECT id FROM subiectematematica.users ${sql} LIMIT 1)`, values,
        );
        if (result.rowCount === null) throw new Error("PostgreSQL did not return an update count.");
        return ok(result.rowCount === 1);
    } catch (error) {
        if (isEmailConflict(error)) return databaseInfraErr(DATABASE_INFRA_ERROR_CODES.POSTGRES_DUPLICATE_KEY, undefined, undefined, error);
        return userInfraErr(USER_INFRA_ERROR_CODES.POSTGRES_USER_UPDATE_ERROR, undefined, undefined, error);
    }
};

const updateById = async (id: UserId, update: UpdateUserPersistenceInput): Promise<Result<boolean>> => {
    if (!isUuidV7(id)) return userInfraErr(USER_INFRA_ERROR_CODES.POSTGRES_USER_INVALID_ID);
    return updateOne({ ids: [id] }, update);
};

const deleteOne = async (filter: FindUsersPersistenceFilter): Promise<Result<boolean>> => {
    try {
        const { sql, values } = buildFilter(filter);
        const result = await getPostgresPool().query(
            `DELETE FROM subiectematematica.users WHERE id = (SELECT id FROM subiectematematica.users ${sql} LIMIT 1)`, values,
        );
        if (result.rowCount === null) throw new Error("PostgreSQL did not return a deletion count.");
        return ok(result.rowCount === 1);
    } catch (error) {
        return userInfraErr(USER_INFRA_ERROR_CODES.POSTGRES_USER_DELETE_ERROR, undefined, undefined, error);
    }
};

const deleteById = async (id: UserId): Promise<Result<boolean>> => {
    if (!isUuidV7(id)) return userInfraErr(USER_INFRA_ERROR_CODES.POSTGRES_USER_INVALID_ID);
    return deleteOne({ ids: [id] });
};

const countDocuments = async (filter: FindUsersPersistenceFilter): Promise<Result<number>> => {
    try {
        const { sql, values } = buildFilter(filter);
        const result = await getPostgresPool().query<{ count: string }>(`SELECT count(*)::text AS count FROM subiectematematica.users ${sql}`, values);
        if (!result.rows[0]) throw new Error("PostgreSQL did not return a user count.");
        return ok(Number(result.rows[0].count));
    } catch (error) {
        return userInfraErr(USER_INFRA_ERROR_CODES.POSTGRES_USER_COUNT_ERROR, undefined, undefined, error);
    }
};

export const userRepository = { createOne, findOneById, findOneByPrimaryEmail, findOne, findMany, updateById, updateOne, deleteById, deleteOne, countDocuments };
