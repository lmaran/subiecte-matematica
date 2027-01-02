// From Application
import type { LogoutCommand } from "#application/auth/logout/logout.use-case.js";
import type { FieldSchema } from "#application/shared/validation/schema.types.js";

export const logoutSchema = { refreshToken: { type: "string", required: true } } as const satisfies Record<keyof LogoutCommand, FieldSchema>;

export const logoutAllSchema = { ...logoutSchema } as const satisfies Record<keyof LogoutCommand, FieldSchema>;
