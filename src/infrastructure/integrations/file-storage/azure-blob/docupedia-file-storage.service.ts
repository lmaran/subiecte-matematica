// From Libraries
import { validate as validateUuid, version as uuidVersion } from "uuid";

export type BuildBlobNameInput = {
    fileId: string;
    extension: string;
    version?: string;
};

export type ParsedBlobName = {
    fileId: string;
    extension: string;
    version?: string;
};

export type FileStorageMetadata = {
    accountName: string;
    containerName: string;
    blobName: string;
};

export type ParsedDocupediaBlobUrl = {
    storage: FileStorageMetadata;
    fileId: string;
    extension: string;
    version?: string;
};

const normalizeExtension = (extension: string): string => extension.trim().replace(/^\./, "").toLowerCase();

const normalizeVersion = (version: string | undefined): string | undefined => {
    if (!version) {
        return undefined;
    }

    const normalized = version.trim();
    return normalized.length > 0 ? normalized : undefined;
};

export const buildDocupediaBlobName = (input: BuildBlobNameInput): string => {
    const extension = normalizeExtension(input.extension);
    const version = normalizeVersion(input.version);

    if (!validateUuid(input.fileId) || uuidVersion(input.fileId) !== 7) {
        throw new Error("Invalid fileId for blob name generation");
    }

    if (!extension) {
        throw new Error("File extension is required for blob name generation");
    }

    return `${input.fileId}${version ? `-${version}` : ""}.${extension}`;
};

export const parseDocupediaBlobName = (blobName: string): ParsedBlobName | null => {
    const normalizedBlobName = blobName.trim();

    if (!normalizedBlobName) {
        return null;
    }

    const dotIndex = normalizedBlobName.lastIndexOf(".");
    if (dotIndex <= 0 || dotIndex === normalizedBlobName.length - 1) {
        return null;
    }

    const extension = normalizeExtension(normalizedBlobName.slice(dotIndex + 1));
    const idAndVersion = normalizedBlobName.slice(0, dotIndex);

    if (!extension) {
        return null;
    }

    const match = idAndVersion.match(/^([0-9a-f]{24}|[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})(?:-(.+))?$/i);
    if (!match) {
        return null;
    }

    const fileId = match[1]!;
    const version = match[2]?.trim();

    if (match[2] !== undefined && !version) {
        return null;
    }

    return {
        fileId,
        extension,
        ...(version ? { version } : {}),
    };
};

export const buildDocupediaBlobUrl = (storage: FileStorageMetadata): string => {
    return `https://${storage.accountName}.blob.core.windows.net/${storage.containerName}/${storage.blobName}`;
};

const parseBlobUrl = (rawUrl: string): URL | null => {
    try {
        return new URL(rawUrl);
    } catch {
        return null;
    }
};

export const parseDocupediaBlobUrl = (rawUrl: string, expectedAccountName: string, expectedContainerName: string): ParsedDocupediaBlobUrl | null => {
    const parsedUrl = parseBlobUrl(rawUrl);

    if (!parsedUrl) {
        return null;
    }

    if (parsedUrl.protocol !== "https:") {
        return null;
    }

    const expectedHost = `${expectedAccountName}.blob.core.windows.net`;
    if (parsedUrl.hostname.toLowerCase() !== expectedHost.toLowerCase()) {
        return null;
    }

    const pathSegments = parsedUrl.pathname.split("/").filter(Boolean);

    if (pathSegments.length !== 2) {
        return null;
    }

    const [containerName = "", blobName = ""] = pathSegments;

    if (containerName !== expectedContainerName) {
        return null;
    }

    const parsedBlobName = parseDocupediaBlobName(blobName);
    if (!parsedBlobName) {
        return null;
    }

    return {
        storage: {
            accountName: expectedAccountName,
            containerName,
            blobName,
        },
        fileId: parsedBlobName.fileId,
        extension: parsedBlobName.extension,
        ...(parsedBlobName.version ? { version: parsedBlobName.version } : {}),
    };
};

export const docupediaFileStorageService = {
    buildDocupediaBlobName,
    parseDocupediaBlobName,
    buildDocupediaBlobUrl,
    parseDocupediaBlobUrl,
};
