export type ValidatorFn = (value: unknown, ...params: unknown[]) => boolean;

export type Message = string | ((...params: unknown[]) => string);

export type ValidatorDefinition = {
    validator: ValidatorFn;
    message?: Message;
};

const validationRules = new Map<string, ValidatorDefinition>();

// We call each function with 2 parameters: "value" and "...params".
// Each validation function should return "true" if the value is valid, or "false", otherwise.
// Definition: { "ruleId": "minLength", "params": [6], "message": "Parola trebuie să aibă minim {0} caractere" }
// Call: validatorFn(value, ...params);

// --- Existență --

validationRules.set("required", {
    validator: (value, isRequired) => {
        if (!isRequired) return true; // dacă required e definit cu flagul false, ignorăm validarea
        return value !== undefined && value !== null && value !== "";
    },
    message: "Câmp obligatoriu",
});

validationRules.set("nullable", {
    validator: (value, nullable) => nullable === true || value !== null,
    message: "Valoarea nu poate fi null",
});

validationRules.set("present", {
    validator: (value, present) => present !== true || value !== undefined,
    message: "Câmpul trebuie furnizat",
});

// --- Tip ---

validationRules.set("type", {
    validator: (value, type) => {
        if (value === undefined || value === null) return true; // handled by required
        switch (type) {
            case "string":
                return typeof value === "string";
            case "number":
                return typeof value === "number" && Number.isFinite(value);
            case "integer":
                return typeof value === "number" && Number.isInteger(value);
            // case "float":
            //     return typeof value === "number" && !isNaN(value) && !Number.isInteger(value);
            case "boolean":
                return typeof value === "boolean";
            case "date":
                return value instanceof Date && !isNaN(value.getTime());
            case "array":
                return Array.isArray(value);
            case "object":
                return typeof value === "object" && !Array.isArray(value) && value !== null;
            case "function":
                return typeof value === "function";
            case "async-iterable":
                return (typeof value === "object" || typeof value === "function") &&
                    value !== null &&
                    Symbol.asyncIterator in value &&
                    typeof value[Symbol.asyncIterator] === "function";
            // case "null":
            //     return value === null;
            default:
                return true;
        }
    },
    message: (type) => `Valoarea trebuie să fie de tipul ${type}`,
});

// --- Format ---

const formatPatterns: Record<string, RegExp> = {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    uri: /^https?:\/\/.+/,
    uuid: /^[0-9a-f]{8}-[0-9a-f]{4}-[1-57][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    slug: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    hostname: /^(?!-)[a-z0-9-]{1,63}(?<!-)(\.[a-z]{2,})+$/i,
    regex: /^(?:(?![\s\S]).)*$|[\s\S]*/, // orice string e un regex potențial valid
    base64: /^[A-Za-z0-9+/]+={0,2}$/,
    "hex-color": /^#([0-9a-f]{3}|[0-9a-f]{6})$/i,
    "rgb-color": /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/,
    alphanumeric: /^[a-z0-9]+$/i,
    ascii: /^[\x00-\x7F]+$/,
    ipv4: /^(\d{1,3}\.){3}\d{1,3}$/,
    ipv6: /^([0-9a-f]{1,4}:){7}[0-9a-f]{1,4}$/i,
    "mac-address": /^([0-9a-f]{2}:){5}[0-9a-f]{2}$/i,
    semver: /^\d+\.\d+\.\d+(-[\w.]+)?(\+[\w.]+)?$/,
    date: /^\d{4}-\d{2}-\d{2}$/,
    time: /^\d{2}:\d{2}:\d{2}$/,
    datetime: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?$/,
    duration: /^P(?:\d+Y)?(?:\d+M)?(?:\d+D)?(?:T(?:\d+H)?(?:\d+M)?(?:\d+S)?)?$/,
    timestamp: /^\d+$/,
    "country-code": /^[A-Z]{2}$/,
    "currency-code": /^[A-Z]{3}$/,
    locale: /^[a-z]{2,3}(-[A-Z]{2})?$/,
    timezone: /^[A-Za-z_]+\/[A-Za-z_]+$/,
    "mime-type": /^[a-z]+\/[a-z0-9.+\-]+$/,
    "file-extension": /^\.[a-z0-9]+$/i,
};

validationRules.set("format", {
    validator: (value, format) => {
        if (value === undefined || value === null) return true;
        const pattern = formatPatterns[String(format)];
        if (!pattern) return true; // format necunoscut => ignorat
        if (value instanceof Date) {
            return !isNaN(value.getTime());
        }
        return typeof value === "string" && pattern.test(value);
    },
    message: (format) => `Format invalid: ${format}`,
});

// --- Lungime string ---

validationRules.set("minLength", {
    validator: (value, length) => {
        if (value === undefined || value === null) return true;
        if (typeof value === "string") return value.length >= Number(length);
        if (Array.isArray(value)) return value.length >= Number(length);
        return true;
    },
    message: (length) => `Minim ${length} caractere`,
});

validationRules.set("maxLength", {
    validator: (value, length) => {
        if (value === undefined || value === null) return true;
        if (typeof value === "string") return value.length <= Number(length);
        if (Array.isArray(value)) return value.length <= Number(length);
        return true;
    },
    message: (length) => `Maxim ${length} caractere`,
});

validationRules.set("length", {
    validator: (value, length) => {
        if (value === undefined || value === null) return true;
        if (typeof value === "string") return value.length === Number(length);
        if (Array.isArray(value)) return value.length === Number(length);
        return true;
    },
    message: (length) => `Lungimea trebuie să fie exact ${length}`,
});

// --- Pattern ---

validationRules.set("pattern", {
    validator: (value, pattern) => {
        if (value === undefined || value === null) return true;
        return typeof value === "string" && (pattern instanceof RegExp ? pattern.test(value) : true);
    },
    message: "Format invalid",
});

validationRules.set("notPattern", {
    validator: (value, pattern) => {
        if (value === undefined || value === null) return true;
        return typeof value === "string" && (pattern instanceof RegExp ? !pattern.test(value) : true);
    },
    message: "Valoarea conține caractere nepermise",
});

// --- Valori numerice ---

validationRules.set("min", {
    validator: (value, min) => {
        if (value === undefined || value === null) return true;
        return typeof value === "number" && value >= Number(min);
    },
    message: (min) => `Valoarea minimă este ${min}`,
});

validationRules.set("max", {
    validator: (value, max) => {
        if (value === undefined || value === null) return true;
        return typeof value === "number" && value <= Number(max);
    },
    message: (max) => `Valoarea maximă este ${max}`,
});

validationRules.set("exclusiveMin", {
    validator: (value, min) => {
        if (value === undefined || value === null) return true;
        return typeof value === "number" && value > Number(min);
    },
    message: (min) => `Valoarea trebuie să fie mai mare decât ${min}`,
});

validationRules.set("exclusiveMax", {
    validator: (value, max) => {
        if (value === undefined || value === null) return true;
        return typeof value === "number" && value < Number(max);
    },
    message: (max) => `Valoarea trebuie să fie mai mică decât ${max}`,
});

validationRules.set("multipleOf", {
    validator: (value, multiple) => {
        if (value === undefined || value === null) return true;
        return typeof value === "number" && value % Number(multiple) === 0;
    },
    message: (multiple) => `Valoarea trebuie să fie multiplu de ${multiple}`,
});

validationRules.set("precision", {
    validator: (value, decimals) => {
        if (value === undefined || value === null) return true;
        if (typeof value !== "number") return true;
        const parts = value.toString().split(".");
        return (parts[1]?.length ?? 0) <= Number(decimals);
    },
    message: (decimals) => `Maxim ${decimals} zecimale permise`,
});

// --- Enumerări ---

validationRules.set("enum", {
    validator: (value, ...allowedValues) => {
        if (value === undefined || value === null) return true;
        return allowedValues.includes(value);
    },
    message: "Valoare nepermisă",
});

validationRules.set("notEnum", {
    validator: (value, ...blockedValues) => {
        if (value === undefined || value === null) return true;
        return !blockedValues.includes(value);
    },
    message: "Valoare interzisă",
});

// --- Array ---

validationRules.set("minItems", {
    validator: (value, min) => {
        if (value === undefined || value === null) return true;
        return Array.isArray(value) && value.length >= Number(min);
    },
    message: (min) => `Minim ${min} elemente`,
});

validationRules.set("maxItems", {
    validator: (value, max) => {
        if (value === undefined || value === null) return true;
        return Array.isArray(value) && value.length <= Number(max);
    },
    message: (max) => `Maxim ${max} elemente`,
});

validationRules.set("uniqueItems", {
    validator: (value, unique) => {
        if (value === undefined || value === null) return true;
        if (!Array.isArray(value) || !unique) return true;
        return new Set(value.map((v) => JSON.stringify(v))).size === value.length;
    },
    message: "Elementele trebuie să fie unice",
});

// --- Date ---

validationRules.set("minDate", {
    validator: (value, min) => {
        if (value === undefined || value === null) return true;
        const date = value instanceof Date ? value : new Date(String(value));
        const minDate = min instanceof Date ? min : new Date(String(min));
        if (isNaN(date.getTime()) || isNaN(minDate.getTime())) return false;
        return date >= minDate;
    },
    message: (min) => `Data trebuie să fie după ${new Date(String(min)).toLocaleDateString("ro-RO")}`,
});

validationRules.set("maxDate", {
    validator: (value, max) => {
        if (value === undefined || value === null) return true;
        const date = value instanceof Date ? value : new Date(String(value));
        const maxDate = max instanceof Date ? max : new Date(String(max));
        if (isNaN(date.getTime()) || isNaN(maxDate.getTime())) return false;
        return date <= maxDate;
    },
    message: (max) => `Data trebuie să fie înainte de ${new Date(String(max)).toLocaleDateString("ro-RO")}`,
});

export { validationRules };
