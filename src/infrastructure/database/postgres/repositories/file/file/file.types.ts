export type FileStorage = {
    accountName: string;
    containerName: string;
    blobName: string;
};

export type FileEntity = {
    id: string;
    organizationId: string;
    storage: FileStorage;
    originalFileName: string;
    mimeType: string;
    size: number;
    url: string;
    createdAt: Date;
    createdBy: string;
    modifiedAt: Date;
    modifiedBy: string;
};

export type NewFileInput = {
    id: string;
    organizationId: string;
    storage: FileStorage;
    originalFileName: string;
    mimeType: string;
    size: number;
    createdBy: string;
    modifiedBy?: string;
    createdAt?: Date;
    modifiedAt?: Date;
};
