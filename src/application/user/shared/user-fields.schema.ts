// From Application
import { ValidationSchema } from "#application/shared/validation/schema.types.js";

// Entity rules: user names and notification email are entity-owned constraints.
export const userFieldSchemas = {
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
} as const satisfies ValidationSchema;
