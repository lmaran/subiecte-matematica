// From Application
import type { FieldSchema } from "#application/shared/validation/schema.types.js";
import type { DeleteFileCommand } from "#application/file/file-delete/file-delete.use-case.js";

export const fileDeleteSchema = {
    userId: { type: "string", required: true, pattern: /\S/ },
    organizationId: { type: "string", required: true, pattern: /\S/ },
    fileId: { type: "string", required: true, pattern: /\S/ },
} as const satisfies Record<keyof DeleteFileCommand, FieldSchema>;
