// From Application
import type { ConfirmEmailCommand } from "#application/auth/confirm-email/confirm-email.use-case.js";
import type { FieldSchema } from "#application/shared/validation/schema.types.js";

export const confirmEmailSchema = { token: { type: "string", required: true } } as const satisfies Record<keyof ConfirmEmailCommand, FieldSchema>;
