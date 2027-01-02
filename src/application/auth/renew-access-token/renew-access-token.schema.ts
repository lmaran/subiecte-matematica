// From Application
import type { RenewAccessTokenCommand } from "#application/auth/renew-access-token/renew-access-token.use-case.js";
import type { FieldSchema } from "#application/shared/validation/schema.types.js";

export const renewAccessTokenSchema = { refreshToken: { type: "string", required: true } } as const satisfies Record<keyof RenewAccessTokenCommand, FieldSchema>;
