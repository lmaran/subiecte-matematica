// From Application
import { ValidationSchema } from "#application/shared/validation/schema.types.js";

// Entity rules: authentication identities require normalized provider identifiers and email.
export const identityFieldSchema = {
    userId: {
        type: "string",
        required: [true, "ID-ul utilizatorului este obligatoriu"],
    },
    provider: {
        type: "string",
        required: [true, "Furnizorul este obligatoriu."],
    },
    providerUserId: {
        type: "string",
        required: [true, "ID-ul utilizatorului primit de la provider este obligatoriu."],
    },
    email: {
        type: "string",
        required: [true, "Emailul este obligatoriu."],
    },

    passwordHash: {
        type: "string",
        required: [false, ""],
        nullable: false,
    },

    emailVerified: {
        type: "boolean",
        required: [true, "Verificarea emailului este obligatorie."],
    },
    isActive: {
        type: "boolean",
        required: [true, "Starea activă este obligatorie."],
    },
} as const satisfies ValidationSchema;
