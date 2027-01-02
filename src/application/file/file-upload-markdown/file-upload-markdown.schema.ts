// From Application
import type { FieldSchema } from "#application/shared/validation/schema.types.js";
import type { UploadMarkdownFilesCommand } from "#application/file/file-upload-markdown/file-upload-markdown.use-case.js";

export const fileUploadMarkdownSchema = {
    authenticatedUserId: { type: "string", required: true, pattern: /\S/ },
    organizationId: { type: "string", required: true, pattern: /\S/ },
    files: { type: "async-iterable", required: true },
    fileType: { type: "string", required: true, enum: { values: ["image", "attachment"] } },
} as const satisfies Record<keyof UploadMarkdownFilesCommand, FieldSchema>;
