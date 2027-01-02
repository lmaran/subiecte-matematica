// From Application
import { appErr, APPLICATION_ERROR_CODES } from "#application/shared/application.errors.js";
// import { organizationsAppErr, ORGANIZATIONS_ERROR_CODES } from "#application/organization/shared/organizations.errors.js";
// import type { Organization } from "#application/organization/shared/organization.type.js";
// import { getOrganizationByIdUseCase } from "#application/organization/organization-get-by-id.query.js";

// From Infrastructure
import { fileRepository } from "#infrastructure/database/postgres/repositories/file/file/file.repository.js";
import type { FileEntity } from "#infrastructure/database/postgres/repositories/file/file/file.types.js";

// From Shared
import { ok, type Result } from "#shared/result/result.js";

type OwnerFileQuery = {
    authenticatedUserId: string;
    organizationId: string;
};

// export const requireOwnerOrganizationFileAccessUseCase = async (query: OwnerFileQuery): Promise<Result<Organization>> => {
//     const organization = await getOrganizationByIdUseCase(query.organizationId);
//     if (!organization.success) return organization;
//     if (!organization.data) return organizationsAppErr(ORGANIZATIONS_ERROR_CODES.ORGANIZATION_NOT_FOUND);
//     if (organization.data.createdBy !== query.authenticatedUserId) {
//         return organizationsAppErr(ORGANIZATIONS_ERROR_CODES.ORGANIZATION_ACCESS_DENIED);
//     }
//     return ok(organization.data);
// };

export const listOwnerOrganizationFilesUseCase = async (query: OwnerFileQuery): Promise<Result<FileEntity[]>> => {
    // const access = await requireOwnerOrganizationFileAccessUseCase(query);
    // if (!access.success) return access;
    return fileRepository.getAllByOrganizationId(query.organizationId);
};

export const getOwnerOrganizationFileUseCase = async (query: OwnerFileQuery & { fileId: string }): Promise<Result<FileEntity>> => {
    // const access = await requireOwnerOrganizationFileAccessUseCase(query);
    // if (!access.success) return access;
    const file = await fileRepository.getOneByIdAndOrganizationId(query.fileId, query.organizationId);
    if (!file.success) return file;
    if (!file.data) return appErr(APPLICATION_ERROR_CODES.INVALID_INPUT, "Fisierul nu a fost gasit.");
    return ok(file.data);
};
