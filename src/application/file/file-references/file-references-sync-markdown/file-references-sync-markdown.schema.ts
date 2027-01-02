// From Application
import type { FieldSchema } from "#application/shared/validation/schema.types.js";
import type { SyncMarkdownFileReferencesCommand } from "#application/file/file-references/file-references-sync-markdown/file-references-sync-markdown.use-case.js";

export const fileReferencesSyncMarkdownSchema = {
    organizationId: { type: "string", required: true, pattern: /\S/ },
    sourceType: { type: "string", required: true, enum: { values: ["lesson", "exercise"] } },
    sourceId: { type: "string", required: true, pattern: /\S/ },
    markdown: { type: "string", present: true, nullable: false },
    authenticatedUserId: { type: "string", required: true, pattern: /\S/ },
} as const satisfies Record<keyof SyncMarkdownFileReferencesCommand, FieldSchema>;
