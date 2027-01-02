// From Application
import { ValidationSchema } from "#application/shared/validation/schema.types.js";
import type { FieldSchema } from "#application/shared/validation/schema.types.js";
import type { SignupCommand } from "#application/auth/signup/signup.use-case.js";

// Entity rules: authentication identities require normalized provider identifiers and email.
export const signupFieldSchema = {
    lastName: {
        type: "string",
        required: [true, "Numele este obligatoriu"],
        minLength: [2, "Numele trebuie să aibă minim {0} caractere"],
        maxLength: [50, "Numele trebuie să aibă maxim {0} caractere"],
    },
    firstName: {
        type: "string",
        required: [true, "Prenumele este obligatoriu"],
        minLength: [2, "Prenumele trebuie să aibă minim {0} caractere"],
        maxLength: [50, "Prenumele trebuie să aibă maxim {0} caractere"],
    },
    email: {
        type: "string",
        required: [true, "Emailul este obligatoriu"],
        pattern: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Emailul trebuie să fie valid"],
    },
    password: {
        type: "string",
        required: [true, "Parola este obligatorie"],
        minLength: [6, "Parola trebuie să aibă minim {0} caractere"],
        //pattern: [/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).+$/, "Trebuie să conțină literă mare, mică și cifră"],
    },
} as const satisfies ValidationSchema;

export const signupSchema = {
    ...signupFieldSchema,
} as const satisfies Record<keyof SignupCommand, FieldSchema>;
