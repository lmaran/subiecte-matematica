// From Infrastructure
import type { FileEntity } from "#infrastructure/database/postgres/repositories/file/file/file.types.js";

export type OrganizationFileItem = FileEntity & {
    createdByDisplayName: string;
    sources: Array<{ sourceType: "lesson" | "exercise"; sourceId: string }>;
};
