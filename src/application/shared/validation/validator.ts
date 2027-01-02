// From Application
import { FieldSchema, ValidationSchema } from "#application/shared/validation/schema.types.js";
import { validationErr } from "#application/shared/application.errors.js";
import { validationRules } from "#application/shared/validation/validation-rules.js";

// From Shared
import { ok, Result, ValidationError } from "#shared/result/result.js";

// Tipuri interne
type NormalizedRule = {
    ruleId: string;
    params: unknown[];
    message?: string | ((...params: unknown[]) => string);
};

// Tratează intâi regulile "required" și "type", apoi restul regulilor în ordinea în care sunt înregistrate în validationRules (nu în ordinea din schemă)
const PRIORITY_RULES = ["required", "type"] as const;

/**
 * Validates a value based on a schema.
 * result = { success: boolean, error: { type: "VALIDATION_ERROR", validationErrors: {} } }.
 */
export function validate(schema: ValidationSchema, data: Record<string, unknown>): Result<true, ValidationError> {
    const validationErrors: Record<string, string> = {};
    const ruleIds = [...validationRules.keys()];

    const validateField = (field: string, fieldSchema: FieldSchema, value: unknown): void => {
        const fieldRules = getFieldRules(fieldSchema, ruleIds); // getFieldRules(schema[field]);

        // Ordinea în care regulile sunt aplicate pe un câmp depinde de ordinea înregistrării în validators, nu de ordinea din schemă
        for (const rule of fieldRules) {
            const ruleDef = validationRules.get(rule.ruleId);

            if (!ruleDef) {
                validationErrors[field] = `Validation rule "${rule.ruleId}" is not registered.`;
                return;
            }

            if (!ruleDef.validator(value, ...rule.params)) {
                const messageTemplate =
                    rule.message ?? // entity-level
                    ruleDef.message ?? // library-level (default message)
                    "Câmp invalid";

                // String interpolation. E.g.: [6, "Minim {0} caractere"] => "Minim 6 caractere"
                validationErrors[field] = formatMessage(messageTemplate, rule.params);
                return; // ignore the remaining rules for the same field
            }
        }

        if ("properties" in fieldSchema && fieldSchema.properties && typeof value === "object" && value !== null && !Array.isArray(value)) {
            const object = value as Record<string, unknown>;
            for (const [key, nestedSchema] of Object.entries(fieldSchema.properties)) {
                validateField(`${field}.${key}`, nestedSchema, object[key]);
            }
        }

        if ("items" in fieldSchema && fieldSchema.items && Array.isArray(value)) {
            const itemSchema = fieldSchema.items;
            for (let index = 0; index < value.length; index += 1) {
                validateField(`${field}.${index}`, itemSchema, value[index]);
            }
        }
    };

    for (const [field, fieldSchema] of Object.entries(schema)) {
        validateField(field, fieldSchema, data[field]);
    }

    if (Object.keys(validationErrors).length > 0) {
        return validationErr(validationErrors);
    }

    return ok(true);
}

const formatMessage = (template: string | ((...params: unknown[]) => string), params: unknown[]): string => {
    if (typeof template === "function") {
        return template(...params);
    }

    return template.replace(/\{(\d+)\}/g, (_, index) => String(params[index] ?? ""));
};

const getFieldRules = (fieldSchema: FieldSchema, registeredRuleIds: string[]): NormalizedRule[] => {
    const registeredSet = new Set(registeredRuleIds);
    const schemaKeys = Object.keys(fieldSchema as Record<string, unknown>);

    const orderedKeys = [
        ...PRIORITY_RULES.filter((r) => schemaKeys.includes(r)),
        ...schemaKeys.filter((k) => !(PRIORITY_RULES as readonly string[]).includes(k)),
    ];

    return orderedKeys.reduce<NormalizedRule[]>((acc, ruleId) => {
        if (!registeredSet.has(ruleId)) return acc;

        const ruleValue = (fieldSchema as Record<string, unknown>)[ruleId];
        if (ruleValue === undefined) return acc;

        acc.push(normalizeRule(ruleId, ruleValue));
        return acc;
    }, []);
};

// Indiferent de input, produce același output. Exemplu:
// Input 1: required: true
// Input 2: required: [true, "Câmp obligatoriu"]
// Output: { ruleId: "required", params:[true], message:"undefind/Câmp obligatoiru" }
export const normalizeRule = (ruleId: string, ruleValue: unknown): NormalizedRule => {
    // ex: minLength: [6, "Minim 6 caractere"]
    if (Array.isArray(ruleValue)) {
        const [value, message] = ruleValue; // primul element din array este considerat parametru, iar al 2-lea este considerat "message"
        return {
            ruleId,
            params: [value],
            ...(message !== undefined && { message }),
        };
    }

    // ex: pattern: /abc/
    if (ruleValue instanceof RegExp) {
        return {
            ruleId,
            params: [ruleValue],
        };
    }

    // ex: enum: { values: [...], message: "..." }
    // mai type-safe =>
    if (typeof ruleValue === "object" && ruleValue !== null && "values" in ruleValue && Array.isArray((ruleValue as { values: unknown[] }).values)) {
        //if (typeof ruleValue === "object" && ruleValue !== null && Array.isArray(ruleValue.values)) {
        const obj = ruleValue as { values: unknown[]; message?: string };
        return {
            ruleId,
            params: obj.values,
            ...(obj.message !== undefined && { message: obj.message }),
        };
    }

    // Primitive values: required: true / minLength: 6 / type: "string" / format: "email" etc.
    return {
        ruleId,
        params: [ruleValue],
    };
};
