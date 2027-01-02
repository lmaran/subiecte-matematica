// From Application
import type { ValidationSchema } from "#application/shared/validation/schema.types.js";

export const getUserByIdSchema = { userId: { type: "string", required: true } } as const satisfies ValidationSchema;
