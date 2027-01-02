type WithMessage<T> = T | [T, string?];

export type FieldType = "string" | "number" | "integer" | "boolean" | "date" | "array" | "object" | "async-iterable" | "function";

export type StringFormat =
    // Text
    | "email"
    | "uri"
    | "uuid"
    | "slug"
    | "hostname"
    | "regex"
    | "base64"
    | "hex-color"
    | "rgb-color"
    | "alphanumeric"
    | "ascii"

    // Network / system
    | "ipv4"
    | "ipv6"
    | "mac-address"

    // Versioning
    | "semver"

    // Locale
    | "country-code" // ISO 3166-1 alpha-2
    | "currency-code" // ISO 4217
    | "locale" // BCP 47 (e.g. "en-US")
    | "timezone" // IANA tz (e.g. "Europe/Bucharest")

    // File / system
    | "mime-type"
    | "file-extension";

type DateFormat =
    | "date" // YYYY-MM-DD
    | "time" // HH:mm:ss
    | "datetime" // ISO 8601
    | "duration" // ISO 8601 duration (e.g. PT1H)
    | "timestamp"; // epoch

export type FieldFormat = StringFormat | DateFormat;

// --- Reguli comune (merg la orice tip) ---
type BaseRules = {
    required?: WithMessage<boolean>;
    present?: WithMessage<boolean>;
    nullable?: WithMessage<boolean>;
    enum?: { values: unknown[]; message?: string };
    notEnum?: { values: unknown[]; message?: string };
};

// Discriminantul pentru "type" nu functioneaza cu WithMessage<>;
// Adică nu te avertizeazădacă pui la un anumit type proprietati care nu au sens pentru acel type (ex: minLength la number).

// --- Reguli specifice per tip ---
type StringRules = BaseRules & {
    type: "string" | ["string", string?];
    format?: WithMessage<StringFormat>;
    minLength?: WithMessage<number>;
    maxLength?: WithMessage<number>;
    length?: WithMessage<number>;
    pattern?: WithMessage<RegExp>;
    notPattern?: WithMessage<RegExp>;
};

// "integer" → număr întreg
// "number" → orice număr (întreg sau float). La fel ca la zod, jsonschema, typeschema
type NumberRules = BaseRules & {
    type: "number" | "integer" | ["number" | "integer", string?];
    min?: WithMessage<number>;
    max?: WithMessage<number>;
    exclusiveMin?: WithMessage<number>;
    exclusiveMax?: WithMessage<number>;
    multipleOf?: WithMessage<number>;
    precision?: WithMessage<number>;
};

type BooleanRules = BaseRules & {
    type: "boolean" | ["boolean", string?];
};

type DateRules = BaseRules & {
    type: "date" | ["date", string?];
    format?: WithMessage<DateFormat>;
    minDate?: WithMessage<Date | string>;
    maxDate?: WithMessage<Date | string>;
};

type ArrayRules = BaseRules & {
    type: "array" | ["array", string?];
    items?: FieldSchema;
    minItems?: WithMessage<number>;
    maxItems?: WithMessage<number>;
    uniqueItems?: WithMessage<boolean>;
    minLength?: WithMessage<number>; // alias pentru minItems dacă preferi
    maxLength?: WithMessage<number>;
};

type ObjectRules = BaseRules & {
    type: "object" | ["object", string?];
    properties?: ValidationSchema;
};

type AsyncIterableRules = BaseRules & {
    type: "async-iterable" | ["async-iterable", string?];
};

type FunctionRules = BaseRules & {
    type: "function" | ["function", string?];
};

// --- Uniunea finală ---
export type FieldSchema = StringRules | NumberRules | BooleanRules | DateRules | ArrayRules | ObjectRules | AsyncIterableRules | FunctionRules;

export type ValidationSchema = Record<string, FieldSchema>;
// sau, dacă vreau să mă asigur că toate cheile din T sunt prezente în schema de validare:
// export type ValidationSchema<T> = Record<keyof T, FieldSchema>;
