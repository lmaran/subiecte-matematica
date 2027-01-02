// From Libraries
import os from "node:os";
import { inspect } from "node:util";

// From Infrastructure
import { ANSI_RESET, EMPTY_LOG_MESSAGE, LOG_LEVEL_COLORS } from "#src/infrastructure/observability/logging/pino/logging.constants.js";
import type { LogFormatName, LogLevelName, ParsedLogRecord } from "#src/infrastructure/observability/logging/pino/logging.types.js";

const padLevelLabel = (levelLabel: string): string => levelLabel.padEnd(5, " ");

const formatTimestamp = (timestamp: number): string => {
    const date = new Date(timestamp);
    const year = String(date.getFullYear());
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hour = String(date.getHours()).padStart(2, "0");
    const minute = String(date.getMinutes()).padStart(2, "0");
    const second = String(date.getSeconds()).padStart(2, "0");
    const millisecond = String(date.getMilliseconds()).padStart(3, "0");

    return `${year}-${month}-${day} ${hour}:${minute}:${second}.${millisecond}`;
};

const colorizeLevelLabel = (levelName: LogLevelName, levelLabel: string): string => {
    return `${LOG_LEVEL_COLORS[levelName]}${levelLabel}${ANSI_RESET}`;
};

const formatContext = (context: Record<string, unknown>): string => {
    if (Object.keys(context).length === 0) return "";

    return inspect(context, {
        depth: null,
        colors: false,
        compact: false,
        sorted: false,
    });
};

const buildBaseLine = (record: ParsedLogRecord, includeTimestamp: boolean): string => {
    const message = record.msg || record.errorStack || "";

    if (message === EMPTY_LOG_MESSAGE) {
        return "";
    }

    const levelLabel = padLevelLabel(record.levelLabel);
    const timestampPart = includeTimestamp ? `${formatTimestamp(record.time)} | ` : "";

    return `${timestampPart}${levelLabel} | ${message}`;
};

const buildExtraBlocks = (record: ParsedLogRecord): string[] => {
    if (record.msg === EMPTY_LOG_MESSAGE) {
        return [];
    }

    const blocks: string[] = [];

    if (record.errorStack) {
        blocks.push(record.errorStack);
    }

    const contextBlock = formatContext(record.context);
    if (contextBlock) {
        blocks.push(contextBlock);
    }

    return blocks;
};

const buildFormattedRecord = (record: ParsedLogRecord, includeTimestamp: boolean, colorize: boolean): string => {
    const message = record.msg || record.errorStack || "";

    if (message === EMPTY_LOG_MESSAGE) {
        return "";
    }

    const levelLabel = padLevelLabel(record.levelLabel);
    const renderedLevelLabel = colorize ? colorizeLevelLabel(record.levelName, levelLabel) : levelLabel;
    const timestampPart = includeTimestamp ? `${formatTimestamp(record.time)} | ` : "";
    const baseLine = `${timestampPart}${renderedLevelLabel} | ${message}`;

    if (!baseLine) {
        return "";
    }

    const extraBlocks = buildExtraBlocks(record);

    return [baseLine, ...extraBlocks].join(os.EOL);
};

export const formatLogRecord = (record: ParsedLogRecord, format: LogFormatName, colorize = false): string => {
    switch (format) {
        case "level-message":
            return buildFormattedRecord(record, false, colorize);
        case "timestamp-level-message":
            return buildFormattedRecord(record, true, colorize);
        default:
            return buildFormattedRecord(record, true, colorize);
    }
};
