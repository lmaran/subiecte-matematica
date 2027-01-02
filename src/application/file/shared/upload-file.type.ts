export type UploadFileType = "image" | "attachment";

export type UploadFileInput = {
    name: string;
    mimeType: string;
    contents: AsyncIterable<Uint8Array>;
    isTruncated: () => boolean;
};

export type UploadFileEvent = { type: "file"; file: UploadFileInput } | { type: "files-limit-reached" };
