export function coerceInteger<T>(value: T): T | number {
    if (typeof value !== "string" || !/^[+-]?\d+$/.test(value)) return value;
    const converted = Number(value);
    return Number.isSafeInteger(converted) ? converted : value;
}

export function coerceBoolean<T>(value: T): T | boolean {
    if (value === "true" || value === "on") return true;
    if (value === "false" || value === "off") return false;
    return value;
}
