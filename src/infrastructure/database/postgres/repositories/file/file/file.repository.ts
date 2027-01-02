// From Infrastructure
import { getPostgresPool } from "#infrastructure/database/postgres/postgres.client.js";
// import { findRankedInOrganization } from "#infrastructure/database/postgres/organization-search.js";
import { isUuidV7, toUuid } from "#infrastructure/shared/uuid.utils.js";
import { FILES_INFRA_ERROR_CODES, filesInfraErr } from "#infrastructure/database/postgres/repositories/file/file/file.errors.js";
import { buildDocupediaBlobUrl } from "#infrastructure/integrations/file-storage/azure-blob/docupedia-file-storage.service.js";
import type { FileEntity, NewFileInput } from "#infrastructure/database/postgres/repositories/file/file/file.types.js";

// From Shared
import { ok, type Result } from "#shared/result/result.js";

type FileRow = Omit<FileEntity, "storage" | "url"> & { accountName: string; containerName: string; blobName: string };
const columns = `id, organization_id AS "organizationId", account_name AS "accountName", container_name AS "containerName",
    blob_name AS "blobName", original_file_name AS "originalFileName", mime_type AS "mimeType", size,
    created_at AS "createdAt", created_by AS "createdBy", modified_at AS "modifiedAt", modified_by AS "modifiedBy"`;
const toEntity = ({ accountName, containerName, blobName, ...row }: FileRow): FileEntity => {
    const storage = { accountName, containerName, blobName };
    return { ...row, storage, url: buildDocupediaBlobUrl(storage) };
};
const invalidId = () => filesInfraErr(FILES_INFRA_ERROR_CODES.POSTGRES_FILE_INVALID_ID);
const failure = (error: unknown) => filesInfraErr(FILES_INFRA_ERROR_CODES.POSTGRES_FILE_ERROR, undefined, undefined, error);

const getAllByOrganizationId = async (organizationId: string): Promise<Result<FileEntity[]>> => {
    if (!isUuidV7(organizationId)) return invalidId();
    try {
        const result = await getPostgresPool().query<FileRow>(`SELECT ${columns} FROM subiectematematica.files WHERE organization_id = $1`, [
            toUuid(organizationId),
        ]);
        return ok(result.rows.map(toEntity));
    } catch (error) {
        return failure(error);
    }
};

const getAll = getAllByOrganizationId;

// const findInOrganization = async (input: { organizationId: string; query: string; skip: number; limit: number }): Promise<Result<{ files: FileEntity[]; total: number }>> => {
//     if (!isUuidV7(input.organizationId)) return invalidId();
//     try {
//         const result = await findRankedInOrganization<FileRow>({
//             ...input, organizationId: toUuid(input.organizationId), table: "files", searchField: "original_file_name", columns,
//         });
//         return ok({ files: result.rows.map(toEntity), total: result.total });
//     } catch (error) { return failure(error); }
// };

const getAllByIdsAndOrganizationId = async (ids: string[], organizationId: string): Promise<Result<FileEntity[]>> => {
    if (!isUuidV7(organizationId) || !ids.every(isUuidV7)) return invalidId();
    if (!ids.length) return ok([]);
    try {
        const result = await getPostgresPool().query<FileRow>(
            `SELECT ${columns} FROM subiectematematica.files WHERE organization_id = $1 AND id = ANY($2::uuid[])`,
            [toUuid(organizationId), ids.map(toUuid)],
        );
        return ok(result.rows.map(toEntity));
    } catch (error) {
        return failure(error);
    }
};

const getAllByLegacyStorageIdsAndOrganizationId = async (ids: string[], organizationId: string): Promise<Result<FileEntity[]>> => {
    if (!isUuidV7(organizationId) || ids.some((id) => !/^[0-9a-f]{24}$/i.test(id))) return invalidId();
    if (!ids.length) return ok([]);
    try {
        const result = await getPostgresPool().query<FileRow>(
            `SELECT ${columns} FROM subiectematematica.files
             WHERE organization_id = $1 AND lower(left(blob_name, 24)) = ANY($2::text[]) AND substring(blob_name FROM 25 FOR 1) IN ('-', '.')`,
            [toUuid(organizationId), [...new Set(ids.map((id) => id.toLowerCase()))]],
        );
        const prefixes = new Set<string>();
        for (const row of result.rows) {
            const prefix = row.blobName.slice(0, 24).toLowerCase();
            if (prefixes.has(prefix)) return filesInfraErr(FILES_INFRA_ERROR_CODES.POSTGRES_FILE_LEGACY_STORAGE_ID_AMBIGUOUS);
            prefixes.add(prefix);
        }
        return ok(result.rows.map(toEntity));
    } catch (error) {
        return failure(error);
    }
};

const getOneById = async (id: string, organizationId: string): Promise<Result<FileEntity | null>> => {
    if (!isUuidV7(id) || !isUuidV7(organizationId)) return invalidId();
    try {
        const result = await getPostgresPool().query<FileRow>(`SELECT ${columns} FROM subiectematematica.files WHERE id = $1 AND organization_id = $2`, [
            toUuid(id),
            toUuid(organizationId),
        ]);
        return ok(result.rows[0] ? toEntity(result.rows[0]) : null);
    } catch (error) {
        return failure(error);
    }
};

const getOneByIdAndOrganizationId = async (id: string, organizationId: string): Promise<Result<FileEntity | null>> => {
    const result = await getAllByIdsAndOrganizationId([id], organizationId);
    return result.success ? ok(result.data[0] ?? null) : result;
};

const deleteAllByIdsAndOrganizationId = async (ids: string[], organizationId: string): Promise<Result<number>> => {
    if (!isUuidV7(organizationId) || !ids.every(isUuidV7)) return invalidId();
    if (!ids.length) return ok(0);
    try {
        const result = await getPostgresPool().query("DELETE FROM subiectematematica.files WHERE organization_id = $1 AND id = ANY($2::uuid[])", [
            toUuid(organizationId),
            ids.map(toUuid),
        ]);
        if (result.rowCount === null) throw new Error("PostgreSQL did not return a deletion count.");
        return ok(result.rowCount);
    } catch (error) {
        return failure(error);
    }
};

const deleteOneByIdAndOrganizationId = async (id: string, organizationId: string): Promise<Result<boolean>> => {
    const result = await deleteAllByIdsAndOrganizationId([id], organizationId);
    return result.success ? ok(result.data === 1) : result;
};

const insertMany = async (items: NewFileInput[]): Promise<Result<FileEntity[]>> => {
    if (
        items.some(
            (item) =>
                !isUuidV7(item.id) ||
                !isUuidV7(item.organizationId) ||
                !isUuidV7(item.createdBy) ||
                (item.modifiedBy !== undefined && !isUuidV7(item.modifiedBy)),
        )
    )
        return invalidId();
    if (!items.length) return ok([]);
    const now = new Date();
    const files: FileEntity[] = items.map((item) => {
        const storage = { ...item.storage };
        return {
            id: toUuid(item.id),
            organizationId: toUuid(item.organizationId),
            storage,
            url: buildDocupediaBlobUrl(storage),
            originalFileName: item.originalFileName,
            mimeType: item.mimeType,
            size: item.size,
            createdAt: item.createdAt ?? now,
            createdBy: toUuid(item.createdBy),
            modifiedAt: item.modifiedAt ?? now,
            modifiedBy: toUuid(item.modifiedBy ?? item.createdBy),
        };
    });
    try {
        const values: unknown[] = [];
        const rows = files.map((file) => {
            const entry = [
                file.id,
                file.organizationId,
                file.storage.accountName,
                file.storage.containerName,
                file.storage.blobName,
                file.originalFileName,
                file.mimeType,
                file.size,
                file.createdAt,
                file.createdBy,
                file.modifiedAt,
                file.modifiedBy,
            ];
            const placeholders = entry.map((value) => {
                values.push(value);
                return `$${values.length}`;
            });
            return `(${placeholders.join(", ")})`;
        });
        await getPostgresPool().query(
            `INSERT INTO subiectematematica.files (id, organization_id, account_name, container_name, blob_name, original_file_name, mime_type,
             size, created_at, created_by, modified_at, modified_by) VALUES ${rows.join(", ")}`,
            values,
        );
        return ok(files);
    } catch (error) {
        return failure(error);
    }
};

const insertOne = async (item: NewFileInput): Promise<Result<FileEntity>> => {
    const result = await insertMany([item]);
    if (!result.success) return result;
    const file = result.data[0];
    if (!file) return failure(new Error("PostgreSQL did not return the inserted file."));
    return ok(file);
};

export const fileRepository = {
    getAll,
    getAllByOrganizationId,
    getAllByIdsAndOrganizationId,
    getAllByLegacyStorageIdsAndOrganizationId,
    getOneById,
    getOneByIdAndOrganizationId,
    deleteOneByIdAndOrganizationId,
    deleteAllByIdsAndOrganizationId,
    insertOne,
    insertMany,
};
