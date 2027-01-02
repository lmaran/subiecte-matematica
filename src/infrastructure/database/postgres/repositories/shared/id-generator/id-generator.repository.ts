// From Libraries
import pg from "pg";
import { v7 as uuidv7 } from "uuid";

// From Infrastructure
import { getPostgresPool } from "#infrastructure/database/postgres/postgres.client.js";
import { isUuidV7, toUuid } from "#infrastructure/shared/uuid.utils.js";
import { DATABASE_INFRA_ERROR_CODES, databaseInfraErr } from "#infrastructure/database/postgres/database.errors.js";
import {
    ID_GENERATOR_INFRA_ERROR_CODES,
    idGeneratorInfraErr,
} from "#infrastructure/database/postgres/repositories/shared/id-generator/id-generator.errors.js";
// import { ORGANIZATIONS_INFRA_ERROR_CODES, organizationsInfraErr } from "#infrastructure/database/postgres/repositories/organization/organization/organization.errors.js";
import type {
    GetNextIdInput,
    InitializeCounterInput,
} from "#infrastructure/database/postgres/repositories/shared/id-generator/id-generator.types.js";

// From Shared
import { ok, type Result } from "#shared/result/result.js";

const initializeCounter = async (input: InitializeCounterInput): Promise<Result<void>> => {
    // if (!isUuidV7(input.organizationId)) return organizationsInfraErr(ORGANIZATIONS_INFRA_ERROR_CODES.POSTGRES_ORGANIZATION_INVALID_ID);

    try {
        await getPostgresPool().query(
            `INSERT INTO subiectematematica.id_generators (id, organization_id, entity_id, next_id)
             VALUES ($1, $2, $3, $4)`,
            [uuidv7(), toUuid(input.organizationId), input.entityId, input.startFrom],
        );
        return ok(undefined);
    } catch (error) {
        if (error instanceof pg.DatabaseError && error.code === "23505" && error.constraint === "id_generators_organization_entity_key") {
            return databaseInfraErr(DATABASE_INFRA_ERROR_CODES.POSTGRES_DUPLICATE_KEY, undefined, undefined, error);
        }
        return idGeneratorInfraErr(ID_GENERATOR_INFRA_ERROR_CODES.POSTGRES_ID_GENERATOR_CREATE_ONE_ERROR, undefined, undefined, error);
    }
};

const getNextId = async (input: GetNextIdInput): Promise<Result<number | null>> => {
    // if (!isUuidV7(input.organizationId)) return organizationsInfraErr(ORGANIZATIONS_INFRA_ERROR_CODES.POSTGRES_ORGANIZATION_INVALID_ID);

    try {
        const result = await getPostgresPool().query<{ next_id: number }>(
            `WITH previous AS (
                SELECT id, next_id FROM subiectematematica.id_generators
                WHERE organization_id = $1 AND entity_id = $2 FOR UPDATE
             )
             UPDATE subiectematematica.id_generators AS counter SET next_id = previous.next_id + 1
             FROM previous WHERE counter.id = previous.id RETURNING previous.next_id`,
            [toUuid(input.organizationId), input.entityId],
        );
        return ok(result.rows[0]?.next_id ?? null);
    } catch (error) {
        return idGeneratorInfraErr(ID_GENERATOR_INFRA_ERROR_CODES.POSTGRES_ID_GENERATOR_FIND_ONE_AND_UPDATE_ERROR, undefined, undefined, error);
    }
};

export const idGeneratorRepository = { initializeCounter, getNextId };
