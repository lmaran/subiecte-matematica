// From Application
import { validationErr } from "#application/shared/application.errors.js";
// import { organizationsAppErr, ORGANIZATIONS_ERROR_CODES } from "#application/organization/shared/organizations.errors.js";
// import { getOrganizationByIdUseCase } from "#application/organization/organization-get-by-id.query.js";
import type { UploadFileEvent, UploadFileType } from "#application/file/shared/upload-file.type.js";
// import { canAccessResourceUseCase } from "#application/organization/role/role-can-access/role-can-access.use-case.js";
import { fileUploadMarkdownSchema } from "#application/file/file-upload-markdown/file-upload-markdown.schema.js";
import { validate } from "#application/shared/validation/validator.js";

// From Infrastructure
import config from "#infrastructure/runtime/config.js";
import { uploadFilesService } from "#infrastructure/integrations/file-storage/azure-blob/upload-files.service.js";
import type { UploadFilesOutput } from "#infrastructure/integrations/file-storage/azure-blob/upload-files.service.js";

// From Shared
import { Result } from "#shared/result/result.js";

// Types

export type UploadMarkdownFilesCommand = {
    authenticatedUserId: string;
    organizationId: string;
    files: AsyncIterable<UploadFileEvent>;
    fileType: UploadFileType;
};

// Use-case

export const MAX_UPLOAD_FILE_SIZE = 10 * 1024 * 1024;
export const MAX_UPLOAD_FILES = 20;

const IMAGE_ALLOWED_EXTENSIONS = ["png", "jpg", "jpeg", "svg", "gif", "webp", "bmp", "avif"];

// const canUserAccessOrganization = async (organizationId: string, authenticatedUserId: string): Promise<Result<boolean>> => {
//     const organizationResult = await getOrganizationByIdUseCase(organizationId);
//     if (!organizationResult.success) {
//         return organizationResult;
//     }

//     if (!organizationResult.data) {
//         return organizationsAppErr(ORGANIZATIONS_ERROR_CODES.ORGANIZATION_NOT_FOUND);
//     }

//     return canAccessResourceUseCase({
//         userId: authenticatedUserId,
//         organizationId,
//         action: "update",
//         resourceType: "organization",
//         resourceId: organizationId,
//     });
// };

export const uploadMarkdownFilesUseCase = async (command: UploadMarkdownFilesCommand): Promise<Result<UploadFilesOutput>> => {
    // 3. Schema validation
    const validation = validate(fileUploadMarkdownSchema, { ...command });
    if (!validation.success) return validation;
    if (typeof command.files[Symbol.asyncIterator] !== "function") {
        return validationErr({ files: "Fișierele trebuie să fie un flux asincron." });
    }

    // 4. Business validation
    const storageAccountName = config.azureBlobStorageAccountName?.trim();
    const storageContainerName = config.azureBlobStorageContainerNameForCustomerFiles?.trim();

    if (!storageAccountName || !storageContainerName) {
        return validationErr({ files: "Configuratia storage pentru fisiere nu este completa." });
    }

    // const accessResult = await canUserAccessOrganization(command.organizationId, command.authenticatedUserId);
    // if (!accessResult.success) {
    //     return accessResult;
    // }

    // if (!accessResult.data) {
    //     return organizationsAppErr(ORGANIZATIONS_ERROR_CODES.ORGANIZATION_ACCESS_DENIED);
    // }

    // 5. Execute operation
    return uploadFilesService.uploadFiles(command.files, {
        maxFileSize: MAX_UPLOAD_FILE_SIZE,
        maxFiles: MAX_UPLOAD_FILES,
        allowedExtensions: command.fileType === "image" ? IMAGE_ALLOWED_EXTENSIONS : [],
        organizationId: command.organizationId,
        createdBy: command.authenticatedUserId,
        accountName: storageAccountName,
        containerName: storageContainerName,
        fileType: command.fileType,
    });
};
