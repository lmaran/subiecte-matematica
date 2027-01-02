export type FileReferenceSourceType = "lesson" | "exercise";

export type FileReferenceEntity = {
    id: string;
    organizationId: string;
    fileId: string;
    sourceType: FileReferenceSourceType;
    sourceId: string;
    createdAt: Date;
    createdBy: string;
};

export type CreateFileReferenceInput = {
    organizationId: string;
    fileId: string;
    sourceType: FileReferenceSourceType;
    sourceId: string;
    createdBy: string;
};
