// From Libraries
import { Readable } from "node:stream";
import {
    BlobGetPropertiesResponse,
    BlobServiceClient,
    BlobUploadCommonResponse,
    BlockBlobUploadResponse,
    ContainerClient,
} from "@azure/storage-blob";

// From Infrastructure
import config from "#infrastructure/runtime/config.js";

export type BlobUploadResult = readonly [response: BlobUploadCommonResponse | BlockBlobUploadResponse, blobUrl: string];

const buildBlobUrl = (containerClient: ContainerClient, blobName: string): string => {
    return `${containerClient.url}/${blobName}`;
};

const getDeleteOptions = () => {
    return {
        deleteSnapshots: "include" as const,
    };
};

export const uploadBlobFromStream = async (
    containerName: string,
    inputFileStream: Readable,
    blobName: string,
    mimeType: string,
): Promise<BlobUploadResult> => {
    const bufferSize = 4 * 1024 * 1024; // Size of each allocated buffer; also the block size for uploaded block blobs. Default value is 8MB
    const maxConcurrency = 5; // Maximum number of allocated buffers; positively correlated with upload concurrency. Default value is 5

    const containerClient = getContainerClient(containerName);
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);

    const blobUploadResponse = await blockBlobClient.uploadStream(inputFileStream, bufferSize, maxConcurrency, {
        blobHTTPHeaders: { blobContentType: mimeType },
    });

    // Response properties: https://learn.microsoft.com/en-us/javascript/api/@azure/storage-blob/blockblobuploadheaders?view=azure-node-latest
    return [blobUploadResponse, buildBlobUrl(containerClient, blobName)] as const;
};

export const uploadBlobFromString = async (
    containerName: string,
    fileContentsAsString: string,
    blobName: string,
    mimeType: string,
): Promise<BlobUploadResult> => {
    const containerClient = getContainerClient(containerName);
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);

    // Upload parameters:
    // https://learn.microsoft.com/en-us/javascript/api/@azure/storage-blob/blockblobclient?view=azure-node-latest#@azure-storage-blob-blockblobclient-upload
    const blobUploadResponse = await blockBlobClient.upload(fileContentsAsString, Buffer.byteLength(fileContentsAsString), {
        blobHTTPHeaders: { blobContentType: mimeType },
    });

    // Response properties:
    // https://learn.microsoft.com/en-us/javascript/api/@azure/storage-blob/blockblobuploadheaders?view=azure-node-latest
    return [blobUploadResponse, buildBlobUrl(containerClient, blobName)] as const;
};

export const downloadBlobToString = async (containerName: string, blobName: string): Promise<string> => {
    const containerClient = getContainerClient(containerName);
    const blobClient = containerClient.getBlobClient(blobName);

    // This also works, but it is the older approach:
    // const downloadResponse = await blobClient.download();
    // const result = await streamHelper.streamToString(downloadResponse.readableStreamBody);

    const result = await blobClient.downloadToBuffer();
    return result.toString();
};

export const downloadBlobToBuffer = async (containerName: string, blobName: string): Promise<Buffer> => {
    const containerClient = getContainerClient(containerName);
    const blobClient = containerClient.getBlobClient(blobName);
    return blobClient.downloadToBuffer();
};

export const deleteBlob = async (containerName: string, blobName: string) => {
    const containerClient = getContainerClient(containerName);
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);
    return blockBlobClient.delete(getDeleteOptions()); // We can use either delete() or deleteIfExists().
};

export const deleteBlobIfExists = async (containerName: string, blobName: string) => {
    const containerClient = getContainerClient(containerName);
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);
    return blockBlobClient.deleteIfExists(getDeleteOptions()); // We can use either delete() or deleteIfExists().
};

export const getBlobProperties = async (containerName: string, blobName: string): Promise<BlobGetPropertiesResponse> => {
    const containerClient = getContainerClient(containerName);
    const blockBlobClient = containerClient.getBlockBlobClient(blobName);
    return blockBlobClient.getProperties();
};

const getContainerClient = (containerName: string): ContainerClient => {
    return getOrCreateBlobServiceClient().getContainerClient(containerName);
};

let blobServiceClient: BlobServiceClient | null = null;

const getOrCreateBlobServiceClient = (): BlobServiceClient => {
    if (blobServiceClient) {
        return blobServiceClient;
    }

    if (!config.azureBlobStorageConnectionString) {
        throw new Error("Missing Azure Blob Storage connection string configuration");
    }

    blobServiceClient = BlobServiceClient.fromConnectionString(config.azureBlobStorageConnectionString);

    return blobServiceClient;
};

export const blobService = {
    uploadBlobFromStream,
    uploadBlobFromString,
    downloadBlobToString,
    downloadBlobToBuffer,
    deleteBlob,
    deleteBlobIfExists,
    getBlobProperties,
};
