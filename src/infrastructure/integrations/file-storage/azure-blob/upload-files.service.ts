// From Libraries
import { Readable } from "node:stream";
import { v7 as uuidv7 } from "uuid";

// From Application
import type { UploadFileEvent, UploadFileInput, UploadFileType } from "#application/file/shared/upload-file.type.js";

// From Infrastructure
import { FILE_UPLOAD_INFRA_ERROR_CODES, fileUploadInfraErr } from "#infrastructure/integrations/file-storage/azure-blob/upload-files.errors.js";
import { logger } from "#infrastructure/observability/logging/pino/logger.js";
import { fileRepository } from "#infrastructure/database/postgres/repositories/file/file/file.repository.js";
import { blobService } from "#infrastructure/integrations/file-storage/azure-blob/blob.service.js";
import {
    buildDocupediaBlobName,
    buildDocupediaBlobUrl,
} from "#infrastructure/integrations/file-storage/azure-blob/docupedia-file-storage.service.js";

// From Shared
import { ok, Result } from "#shared/result/result.js";

export type UploadFileStatusCode =
    "too-many-files" | "unknown-file-extension" | "size-too-large" | "invalid-mime-type" | "error-on-save-to-blob" | "error-on-save-to-db";

type UploadFileInternalStatusCode = UploadFileStatusCode | "in-progress";

export type UploadFileResult = {
    name: string;
    isSuccess?: boolean;
    size?: number;
    id?: string;
    url?: string;
    mimeType?: string;
    statusCode?: UploadFileStatusCode;
    statusMessage?: string;
};

type UploadFileInternalResult = Omit<UploadFileResult, "statusCode"> & {
    statusCode?: UploadFileInternalStatusCode;
};

export type UploadFilesOutput = {
    statusCode?: "too-many-files";
    statusMessage?: string;
    files: UploadFileResult[];
};

export type UploadFilesParams = {
    maxFileSize: number;
    maxFiles: number;
    allowedExtensions?: string[];
    organizationId: string;
    createdBy: string;
    accountName: string;
    containerName: string;
    fileType: UploadFileType;
};

const getFileExtension = (filename: string): string => {
    const dotIndex = filename.lastIndexOf(".");
    if (dotIndex < 0 || dotIndex === filename.length - 1) {
        return "";
    }

    return filename.slice(dotIndex + 1).toLowerCase();
};

const getExtensionFromMimeType = (mimeType: string): string => {
    const normalizedMime = mimeType.toLowerCase().trim();

    if (normalizedMime === "image/jpeg") {
        return "jpg";
    }

    if (normalizedMime === "image/png") {
        return "png";
    }

    if (normalizedMime === "image/gif") {
        return "gif";
    }

    if (normalizedMime === "image/webp") {
        return "webp";
    }

    if (normalizedMime === "image/svg+xml") {
        return "svg";
    }

    if (normalizedMime === "image/bmp") {
        return "bmp";
    }

    if (normalizedMime === "image/avif") {
        return "avif";
    }

    if (normalizedMime === "application/pdf") {
        return "pdf";
    }

    return "";
};

const toPublicOutput = (output: { statusCode?: "too-many-files"; statusMessage?: string; files: UploadFileInternalResult[] }): UploadFilesOutput => {
    return {
        ...(output.statusCode ? { statusCode: output.statusCode } : {}),
        ...(output.statusMessage ? { statusMessage: output.statusMessage } : {}),
        files: output.files.map((file) => {
            if (file.statusCode !== "in-progress") {
                return file;
            }

            const { statusCode, ...rest } = file;
            return rest;
        }),
    };
};

const discardFileContents = async (contents: AsyncIterable<Uint8Array>): Promise<void> => {
    const stream = Readable.from(contents);

    await new Promise<void>((resolve, reject) => {
        stream.once("end", resolve);
        stream.once("error", reject);
        stream.resume();
    });
};

const safeDeleteBlob = (containerName: string, blobName: string): void => {
    void blobService.deleteBlobIfExists(containerName, blobName).catch((error) => {
        logger.error(
            {
                error,
                blobName,
                containerName,
            },
            "Nu s-a putut sterge blob-ul dupa un esec de upload.",
        );
    });
};

const processFile = async (
    fileInput: UploadFileInput,
    result: { files: UploadFileInternalResult[] },
    params: UploadFilesParams,
    normalizedAllowedExtensions: Set<string>,
): Promise<void> => {
    const { containerName, organizationId, createdBy, accountName, fileType, maxFileSize } = params;
    const { name, mimeType } = fileInput;

    const file: UploadFileInternalResult = {
        name,
        mimeType,
        statusCode: "in-progress",
    };
    result.files.push(file);

    let blobName: string | null = null;

    try {
        const fileExtension = getFileExtension(name);
        const fallbackExtension = getExtensionFromMimeType(mimeType);
        const resolvedExtension = fileExtension || fallbackExtension || "bin";

        if (fileType === "image" && !mimeType.toLowerCase().startsWith("image/")) {
            file.isSuccess = false;
            file.statusCode = "invalid-mime-type";
            file.statusMessage = "Pentru imagini sunt permise doar fisiere cu MIME type image/*.";
            await discardFileContents(fileInput.contents);
            return;
        }

        if (normalizedAllowedExtensions.size > 0 && !normalizedAllowedExtensions.has(resolvedExtension)) {
            file.isSuccess = false;
            file.statusCode = "unknown-file-extension";
            file.statusMessage = `Sunt permise doar fisiere cu extensia ${Array.from(normalizedAllowedExtensions).join(", ")}.`;
            await discardFileContents(fileInput.contents);
            return;
        }

        const fileId = uuidv7();
        blobName = buildDocupediaBlobName({
            fileId,
            extension: resolvedExtension,
        });

        const [blobUploadResponse] = await blobService.uploadBlobFromStream(containerName, Readable.from(fileInput.contents), blobName, mimeType);

        if (blobUploadResponse.errorCode) {
            file.isSuccess = false;
            file.statusCode = "error-on-save-to-blob";
            file.statusMessage = `A aparut o eroare la salvarea fisierului in blob. Cod eroare: ${blobUploadResponse.errorCode}.`;

            safeDeleteBlob(containerName, blobName);

            return;
        }

        if (fileInput.isTruncated()) {
            file.isSuccess = false;
            file.statusCode = "size-too-large";
            file.statusMessage = `Sunt permise doar fisiere mai mici de ${maxFileSize / (1024 * 1024)}MB.`;

            safeDeleteBlob(containerName, blobName);

            return;
        }

        const blobProperties = await blobService.getBlobProperties(containerName, blobName);
        const size = blobProperties.contentLength ?? 0;

        const dbInsertResult = await fileRepository.insertOne({
            id: fileId,
            organizationId,
            storage: {
                accountName,
                containerName,
                blobName,
            },
            originalFileName: name,
            mimeType,
            size,
            createdBy,
        });

        if (!dbInsertResult.success) {
            file.isSuccess = false;
            file.statusCode = "error-on-save-to-db";
            file.statusMessage = "A aparut o eroare la salvarea fisierului in baza de date.";

            safeDeleteBlob(containerName, blobName);

            return;
        }

        const fileUrl = buildDocupediaBlobUrl(dbInsertResult.data.storage);

        file.isSuccess = true;
        file.url = fileUrl;
        file.id = dbInsertResult.data.id;
        file.size = dbInsertResult.data.size;
        file.mimeType = dbInsertResult.data.mimeType;

        delete file.statusCode;
        delete file.statusMessage;
    } catch (error) {
        logger.error({ error, filename: name, containerName }, "Nu s-a putut procesa fisierul incarcat.");
        file.isSuccess = false;
        file.statusCode = "error-on-save-to-blob";
        file.statusMessage = "A aparut o eroare la procesarea fisierului.";

        if (blobName) {
            safeDeleteBlob(containerName, blobName);
        }
    }
};

const uploadFiles = async (files: AsyncIterable<UploadFileEvent>, params: UploadFilesParams): Promise<Result<UploadFilesOutput>> => {
    const { maxFileSize, maxFiles, allowedExtensions = [] } = params;

    const normalizedAllowedExtensions = new Set(
        allowedExtensions.map((extension) => extension.toLowerCase().replace(/^\./, "")).filter((extension) => extension.length > 0),
    );

    const result: { statusCode?: "too-many-files"; statusMessage?: string; files: UploadFileInternalResult[] } = { files: [] };
    const fileProcessingTasks: Promise<void>[] = [];

    try {
        for await (const event of files) {
            if (event.type === "files-limit-reached") {
                result.statusCode = "too-many-files";
                result.statusMessage = `Sunt permise maxim ${maxFiles} fisiere.`;
                continue;
            }

            fileProcessingTasks.push(processFile(event.file, result, params, normalizedAllowedExtensions));
        }

        await Promise.all(fileProcessingTasks);
        return ok(toPublicOutput(result));
    } catch (error) {
        await Promise.all(fileProcessingTasks);
        return fileUploadInfraErr(FILE_UPLOAD_INFRA_ERROR_CODES.FILE_UPLOAD_STREAM_PROCESSING_ERROR, undefined, undefined, error);
    }
};

export const uploadFilesService = {
    uploadFiles,
};
