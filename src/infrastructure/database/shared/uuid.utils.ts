// From Libraries
import { validate, version } from "uuid";

export const isUuidV7 = (value: string): boolean => typeof value === "string" && validate(value) && version(value) === 7;

export const toUuid = (value: string): string => {
    if (!isUuidV7(value)) throw new TypeError("Invalid UUIDv7.");
    return value.toLowerCase();
};

export const toUuidArray = (values: string[]): string[] => values.map(toUuid);

export const toStringId = (value: string): string => toUuid(value);
