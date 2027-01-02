// From Infrastructure
import { LOG_LEVEL_LABELS } from "#src/infrastructure/observability/logging/pino/logging.constants.js";
import type { LogLevelName, ParsedLogRecord } from "#src/infrastructure/observability/logging/pino/logging.types.js";

const LOG_METADATA_KEYS = new Set(["level", "time", "msg", "pid", "hostname", "v"]);
const ERROR_METADATA_KEYS = new Set(["type", "message", "stack"]);

const getLevelName = (level: number): LogLevelName => {
    if (level <= 10) return "trace";
    if (level <= 20) return "debug";
    if (level <= 30) return "info";
    if (level <= 40) return "warn";
    if (level <= 50) return "error";
    return "fatal";
};

const toStringValue = (value: unknown): string => {
    if (typeof value === "string") return value;
    if (value === null || value === undefined) return "";
    return String(value);
};

const isPlainObject = (value: unknown): value is Record<string, unknown> => {
    return typeof value === "object" && value !== null && !Array.isArray(value);
};

const getContextFromRecord = (record: Record<string, unknown>): Record<string, unknown> => {
    const contextEntries = Object.entries(record).filter(([key]) => !LOG_METADATA_KEYS.has(key) && key !== "err");
    const context = Object.fromEntries(contextEntries);

    if (isPlainObject(record.err)) {
        const errorContextEntries = Object.entries(record.err).filter(([key]) => !ERROR_METADATA_KEYS.has(key));

        if (errorContextEntries.length > 0) {
            context.err = Object.fromEntries(errorContextEntries);
        }
    } else if (record.err !== undefined) {
        context.err = record.err;
    }

    return context;
};

const normalizeRecord = (rawRecord: Record<string, unknown>): ParsedLogRecord => {
    const level = typeof rawRecord.level === "number" ? rawRecord.level : 30;
    const levelName = getLevelName(level);
    const time = typeof rawRecord.time === "number" ? rawRecord.time : Date.now();
    const msg = toStringValue(rawRecord.msg);
    const context = getContextFromRecord(rawRecord);
    const errorStack = isPlainObject(rawRecord.err) && typeof rawRecord.err.stack === "string" ? rawRecord.err.stack : undefined;

    return {
        level,
        levelName,
        levelLabel: LOG_LEVEL_LABELS[levelName],
        time,
        msg,
        context,
        ...(errorStack ? { errorStack } : {}),
    };
};

export const parseLogChunk = (chunk: string): ParsedLogRecord[] => {
    const lines = chunk.split(/\r?\n/);
    const records: ParsedLogRecord[] = [];

    for (const line of lines) {
        if (!line.trim()) continue;

        try {
            const rawRecord = JSON.parse(line) as Record<string, unknown>;
            records.push(normalizeRecord(rawRecord));
        } catch {
            records.push({
                level: 30,
                levelName: "info",
                levelLabel: LOG_LEVEL_LABELS.info,
                time: Date.now(),
                msg: line,
                context: {},
            });
        }
    }

    return records;
};
