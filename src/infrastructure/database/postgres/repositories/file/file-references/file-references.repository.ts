// From Libraries
import { v7 as uuidv7 } from "uuid";

// From Infrastructure
import { getPostgresPool } from "#infrastructure/database/postgres/postgres.client.js";
import { isUuidV7, toUuid } from "#infrastructure/shared/uuid.utils.js";
import { FILE_REFERENCES_INFRA_ERROR_CODES, fileReferencesInfraErr } from "#infrastructure/database/postgres/repositories/file/file-references/file-references.errors.js";
import type { CreateFileReferenceInput, FileReferenceEntity, FileReferenceSourceType } from "#infrastructure/database/postgres/repositories/file/file-references/file-references.types.js";

// From Shared
import { ok, type Result } from "#shared/result/result.js";

const columns = `id, organization_id AS "organizationId", file_id AS "fileId", source_type AS "sourceType",
    source_id AS "sourceId", created_at AS "createdAt", created_by AS "createdBy"`;
const invalidId = () => fileReferencesInfraErr(FILE_REFERENCES_INFRA_ERROR_CODES.POSTGRES_FILE_REFERENCE_INVALID_ID);
const failure = (error: unknown) => fileReferencesInfraErr(FILE_REFERENCES_INFRA_ERROR_CODES.POSTGRES_FILE_REFERENCE_ERROR, undefined, undefined, error);
type Source = { organizationId: string; sourceType: FileReferenceSourceType; sourceId: string };
type File = { organizationId: string; fileId: string };

const createOne = async (input: CreateFileReferenceInput): Promise<Result<FileReferenceEntity>> => {
    if (![input.organizationId, input.fileId, input.sourceId, input.createdBy].every(isUuidV7)) return invalidId();
    try {
        const result = await getPostgresPool().query<FileReferenceEntity>(
            `INSERT INTO subiectematematica.file_references (id, organization_id, file_id, source_type, source_id, created_at, created_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             ON CONFLICT (organization_id, file_id, source_type, source_id) DO UPDATE SET file_id = EXCLUDED.file_id
             RETURNING ${columns}`,
            [uuidv7(), toUuid(input.organizationId), toUuid(input.fileId), input.sourceType, toUuid(input.sourceId), new Date(), toUuid(input.createdBy)],
        );
        if (!result.rows[0]) throw new Error("PostgreSQL did not return the file reference.");
        return ok(result.rows[0]);
    } catch (error) { return failure(error); }
};

const createMany = async (items: CreateFileReferenceInput[]): Promise<Result<FileReferenceEntity[]>> => {
    const created: FileReferenceEntity[] = [];
    for (const item of items) {
        const result = await createOne(item);
        if (!result.success) return result;
        created.push(result.data);
    }
    return ok(created);
};

const findManyBySource = async (input: Source): Promise<Result<FileReferenceEntity[]>> => {
    if (![input.organizationId, input.sourceId].every(isUuidV7)) return invalidId();
    try {
        const result = await getPostgresPool().query<FileReferenceEntity>(
            `SELECT ${columns} FROM subiectematematica.file_references WHERE organization_id = $1 AND source_type = $2 AND source_id = $3`,
            [toUuid(input.organizationId), input.sourceType, toUuid(input.sourceId)],
        );
        return ok(result.rows);
    } catch (error) { return failure(error); }
};

const findManyByFileIds = async (input: { organizationId: string; fileIds: string[] }): Promise<Result<FileReferenceEntity[]>> => {
    if (!isUuidV7(input.organizationId) || !input.fileIds.every(isUuidV7)) return invalidId();
    if (!input.fileIds.length) return ok([]);
    try {
        const result = await getPostgresPool().query<FileReferenceEntity>(
            `SELECT ${columns} FROM subiectematematica.file_references WHERE organization_id = $1 AND file_id = ANY($2::uuid[]) ORDER BY source_type COLLATE "C", source_id`,
            [toUuid(input.organizationId), [...new Set(input.fileIds.map(toUuid))]],
        );
        return ok(result.rows);
    } catch (error) { return failure(error); }
};

const findManyByFileId = async (input: File): Promise<Result<FileReferenceEntity[]>> =>
    findManyByFileIds({ organizationId: input.organizationId, fileIds: [input.fileId] });

const deleteManyBySource = async (input: Source): Promise<Result<number>> => {
    if (![input.organizationId, input.sourceId].every(isUuidV7)) return invalidId();
    try {
        const result = await getPostgresPool().query(
            "DELETE FROM subiectematematica.file_references WHERE organization_id = $1 AND source_type = $2 AND source_id = $3",
            [toUuid(input.organizationId), input.sourceType, toUuid(input.sourceId)],
        );
        if (result.rowCount === null) throw new Error("PostgreSQL did not return a deletion count.");
        return ok(result.rowCount);
    } catch (error) { return failure(error); }
};

const deleteManyBySourceAndFileIds = async (input: Source & { fileIds: string[] }): Promise<Result<number>> => {
    if (![input.organizationId, input.sourceId, ...input.fileIds].every(isUuidV7)) return invalidId();
    if (!input.fileIds.length) return ok(0);
    try {
        const result = await getPostgresPool().query(
            "DELETE FROM subiectematematica.file_references WHERE organization_id = $1 AND source_type = $2 AND source_id = $3 AND file_id = ANY($4::uuid[])",
            [toUuid(input.organizationId), input.sourceType, toUuid(input.sourceId), input.fileIds.map(toUuid)],
        );
        if (result.rowCount === null) throw new Error("PostgreSQL did not return a deletion count.");
        return ok(result.rowCount);
    } catch (error) { return failure(error); }
};

const existsOne = async (input: Source & File): Promise<Result<boolean>> => {
    if (![input.organizationId, input.fileId, input.sourceId].every(isUuidV7)) return invalidId();
    try {
        const result = await getPostgresPool().query(
            "SELECT 1 FROM subiectematematica.file_references WHERE organization_id = $1 AND file_id = $2 AND source_type = $3 AND source_id = $4 LIMIT 1",
            [toUuid(input.organizationId), toUuid(input.fileId), input.sourceType, toUuid(input.sourceId)],
        );
        return ok(result.rows.length > 0);
    } catch (error) { return failure(error); }
};

export const fileReferencesRepository = { createOne, createMany, findManyBySource, findManyByFileId, findManyByFileIds,
    deleteManyBySource, deleteManyBySourceAndFileIds, existsOne };
