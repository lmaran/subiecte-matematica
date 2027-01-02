// From Application
import { validationErr } from "#application/shared/application.errors.js";
import { fileReferencesAppErr, FILE_REFERENCES_ERROR_CODES } from "#application/file/file-references/file-references.errors.js";
import { fileReferencesSyncMarkdownSchema } from "#application/file/file-references/file-references-sync-markdown/file-references-sync-markdown.schema.js";
import { validate } from "#application/shared/validation/validator.js";

// From Infrastructure
import config from "#infrastructure/runtime/config.js";
import { fileRepository } from "#infrastructure/database/postgres/repositories/file/file/file.repository.js";
import { fileReferencesRepository } from "#infrastructure/database/postgres/repositories/file/file-references/file-references.repository.js";
import type { FileReferenceSourceType } from "#infrastructure/database/postgres/repositories/file/file-references/file-references.types.js";
import { markdownFileReferencesService } from "#infrastructure/markdown/markdown-it/markdown-file-references.service.js";

// From Shared
import { Result } from "#shared/result/result.js";

// Types

export type SyncMarkdownFileReferencesCommand = {
    organizationId: string;
    sourceType: FileReferenceSourceType;
    sourceId: string;
    markdown: string;
    authenticatedUserId: string;
};

type SyncMarkdownFileReferencesOutput = {
    referencedFileIds: string[];
    createdReferencesCount: number;
    deletedReferencesCount: number;
};

// Use-case

const getStorageConfiguration = (): Result<{ accountName: string; containerName: string }> => {
    const accountName = config.azureBlobStorageAccountName?.trim();
    const containerName = config.azureBlobStorageContainerNameForCustomerFiles?.trim();

    if (!accountName || !containerName) {
        return validationErr({ content: "Lipseste configuratia storage pentru sincronizarea referintelor de fisiere." });
    }

    return {
        success: true,
        data: {
            accountName,
            containerName,
        },
    };
};

export const syncMarkdownFileReferencesUseCase = async (
    command: SyncMarkdownFileReferencesCommand,
): Promise<Result<SyncMarkdownFileReferencesOutput>> => {
    // 3. Schema validation
    const validation = validate(fileReferencesSyncMarkdownSchema, { ...command });
    if (!validation.success) return validation;

    // 4. Business validation
    const storageConfigResult = getStorageConfiguration();
    if (!storageConfigResult.success) {
        return storageConfigResult;
    }

    const extractionResult = markdownFileReferencesService.extractDocupediaFileIdsFromMarkdown(command.markdown, {
        accountName: storageConfigResult.data.accountName,
        containerName: storageConfigResult.data.containerName,
    });

    if (extractionResult.invalidDocupediaUrls.length > 0) {
        return fileReferencesAppErr(FILE_REFERENCES_ERROR_CODES.MARKDOWN_FILE_URL_INVALID);
    }

    const legacyStorageIds = extractionResult.fileIds.filter((id) => /^[0-9a-f]{24}$/i.test(id));
    const currentFileIds = extractionResult.fileIds.filter((id) => !/^[0-9a-f]{24}$/i.test(id));
    let legacyFileIds: string[] = [];

    if (legacyStorageIds.length > 0) {
        const legacyFilesResult = await fileRepository.getAllByLegacyStorageIdsAndOrganizationId(legacyStorageIds, command.organizationId);
        if (!legacyFilesResult.success) return legacyFilesResult;

        const legacyFilesByStorageId = new Map(legacyFilesResult.data.map((file) => [file.storage.blobName.slice(0, 24).toLowerCase(), file.id]));
        if (legacyStorageIds.some((id) => !legacyFilesByStorageId.has(id.toLowerCase()))) {
            return fileReferencesAppErr(FILE_REFERENCES_ERROR_CODES.MARKDOWN_FILE_REFERENCE_NOT_FOUND);
        }
        legacyFileIds = legacyStorageIds.map((id) => legacyFilesByStorageId.get(id.toLowerCase())!);
    }

    const referencedFileIds = [...new Set([...currentFileIds, ...legacyFileIds])];

    const existingReferencesResult = await fileReferencesRepository.findManyBySource({
        organizationId: command.organizationId,
        sourceType: command.sourceType,
        sourceId: command.sourceId,
    });
    if (!existingReferencesResult.success) {
        return existingReferencesResult;
    }

    const existingReferenceFileIds = new Set(existingReferencesResult.data.map((reference) => reference.fileId));

    const referencedFilesResult = await fileRepository.getAllByIdsAndOrganizationId(referencedFileIds, command.organizationId);
    if (!referencedFilesResult.success) {
        return referencedFilesResult;
    }

    const existingFilesById = new Set(referencedFilesResult.data.map((file) => file.id));
    const missingFileIds = referencedFileIds.filter((fileId) => !existingFilesById.has(fileId));

    if (missingFileIds.length > 0) {
        return fileReferencesAppErr(FILE_REFERENCES_ERROR_CODES.MARKDOWN_FILE_REFERENCE_NOT_FOUND);
    }

    // 5. Execute operation
    const fileIdsToCreate = referencedFileIds.filter((fileId) => !existingReferenceFileIds.has(fileId));
    const fileIdsToDelete = existingReferencesResult.data
        .map((reference) => reference.fileId)
        .filter((fileId) => !referencedFileIds.includes(fileId));

    if (fileIdsToCreate.length > 0) {
        const createReferencesResult = await fileReferencesRepository.createMany(
            fileIdsToCreate.map((fileId) => ({
                organizationId: command.organizationId,
                fileId,
                sourceType: command.sourceType,
                sourceId: command.sourceId,
                createdBy: command.authenticatedUserId,
            })),
        );
        if (!createReferencesResult.success) {
            return createReferencesResult;
        }
    }

    let deletedReferencesCount = 0;

    if (fileIdsToDelete.length > 0) {
        const deleteReferencesResult = await fileReferencesRepository.deleteManyBySourceAndFileIds({
            organizationId: command.organizationId,
            sourceType: command.sourceType,
            sourceId: command.sourceId,
            fileIds: fileIdsToDelete,
        });
        if (!deleteReferencesResult.success) {
            return deleteReferencesResult;
        }

        deletedReferencesCount = deleteReferencesResult.data;
    }

    return {
        success: true,
        data: {
            referencedFileIds,
            createdReferencesCount: fileIdsToCreate.length,
            deletedReferencesCount,
        },
    };
};
