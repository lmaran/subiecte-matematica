// From Application
import type { ValidationSchema } from "#application/shared/validation/schema.types.js";

export const userSummariesSchema = {
    userIds: { type: "array", required: true, items: { type: "string", required: true } },
} as const satisfies ValidationSchema;
