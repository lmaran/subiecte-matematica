// From Application
import { userFieldSchemas } from "#application/user/shared/user-fields.schema.js";
import type { CreateUserInput } from "#application/user/create-user/create-user.use-case.js";
import type { FieldSchema } from "#application/shared/validation/schema.types.js";

export const createUserSchema = {
    ...userFieldSchemas,
    primaryEmail: { type: "string", required: [true, "Emailul este obligatoriu"] },
    status: { type: "string", required: true, enum: { values: ["active", "pending", "suspended"] } },
} as const satisfies Record<keyof CreateUserInput, FieldSchema>;
