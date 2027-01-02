// From Application
import type { FieldSchema } from "#application/shared/validation/schema.types.js";
import type { LoginCommand } from "#application/auth/login/login.use-case.js";

// Application rules: login requires credentials but does not enforce the new-password policy.
export const loginSchema = {
    email: {
        type: "string",
        required: [true, "Emailul este obligatoriu"],
        // pattern: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Email invalid"],
    },

    password: {
        type: "string",
        required: [true, "Parola este obligatorie"],
        // minLength: [6, "Parola trebuie să aibă minim {0} caractere"],
        //pattern: [/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).+$/, "Trebuie să conțină literă mare, mică și cifră"],
    },
    deviceId: { type: "string", required: true },
    userAgent: { type: "string", required: true },
    ipAddress: { type: "string", required: true },
} as const satisfies Record<keyof LoginCommand, FieldSchema>;
