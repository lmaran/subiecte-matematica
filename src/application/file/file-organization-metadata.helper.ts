// From Application
import type { OrganizationFileItem } from "#application/file/shared/organization-file-item.type.js";
import { getUserSummariesUseCase } from "#application/user/user-summary.query.js";

// From Infrastructure
import { fileReferencesRepository } from "#infrastructure/database/postgres/repositories/file/file-references/file-references.repository.js";
import type { FileEntity } from "#infrastructure/database/postgres/repositories/file/file/file.types.js";

// From Shared
import { ok, type Result } from "#shared/result/result.js";

export const loadOrganizationFileMetadata = async (organizationId: string, files: FileEntity[]): Promise<Result<OrganizationFileItem[]>> => {
    if (files.length === 0) return ok([]);
    const [references, users] = await Promise.all([
        fileReferencesRepository.findManyByFileIds({ organizationId, fileIds: files.map((file) => file.id) }),
        getUserSummariesUseCase([...new Set(files.map((file) => file.createdBy))]),
    ]);
    if (!references.success) return references;
    if (!users.success) return users;
    const names = new Map(users.data.map((user) => [user.id, `${user.firstName} ${user.lastName}`.trim()]));
    const sourcesByFileId = new Map<string, OrganizationFileItem["sources"]>();
    for (const reference of references.data) {
        const sources = sourcesByFileId.get(reference.fileId) ?? [];
        sources.push({ sourceType: reference.sourceType, sourceId: reference.sourceId });
        sourcesByFileId.set(reference.fileId, sources);
    }
    return ok(
        files.map((file) => ({
            ...file,
            createdByDisplayName: names.get(file.createdBy) || file.createdBy,
            sources: sourcesByFileId.get(file.id) ?? [],
        })),
    );
};
