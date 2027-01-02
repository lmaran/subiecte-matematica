// From Application
import { appErr, APPLICATION_ERROR_CODES } from "#application/shared/application.errors.js";
// import { getOrganizationByIdUseCase } from "#application/organization/organization-get-by-id.query.js";
// import { organizationsAppErr, ORGANIZATIONS_ERROR_CODES } from "#application/organization/shared/organizations.errors.js";
import { fileDeleteSchema } from "#application/file/file-delete/file-delete.schema.js";
import { validate } from "#application/shared/validation/validator.js";

// From Infrastructure
import { fileRepository } from "#infrastructure/database/postgres/repositories/file/file/file.repository.js";
import { blobService } from "#infrastructure/integrations/file-storage/azure-blob/blob.service.js";

// From Shared
import { type Result } from "#shared/result/result.js";

// Types

export type DeleteFileCommand = { userId: string; organizationId: string; fileId: string };

// Use-case

export const deleteFileUseCase = async (command: DeleteFileCommand): Promise<Result<boolean>> => {
    // 3. Schema validation
    const validation = validate(fileDeleteSchema, { ...command });
    if (!validation.success) return validation;

    // // 4. Business validation
    // const organizationResult = await getOrganizationByIdUseCase(command.organizationId);
    // if (!organizationResult.success) return organizationResult;
    // if (!organizationResult.data) return organizationsAppErr(ORGANIZATIONS_ERROR_CODES.ORGANIZATION_NOT_FOUND);
    // if (organizationResult.data.createdBy !== command.userId) {
    //     return organizationsAppErr(ORGANIZATIONS_ERROR_CODES.ORGANIZATION_ACCESS_DENIED);
    // }

    const fileResult = await fileRepository.getOneByIdAndOrganizationId(command.fileId, command.organizationId);
    if (!fileResult.success) return fileResult;
    if (!fileResult.data) return appErr(APPLICATION_ERROR_CODES.INVALID_INPUT, "Fisierul nu a fost gasit.");

    // 5. Execute operation
    await blobService.deleteBlobIfExists(fileResult.data.storage.containerName, fileResult.data.storage.blobName);
    return fileRepository.deleteOneByIdAndOrganizationId(command.fileId, command.organizationId);
};
