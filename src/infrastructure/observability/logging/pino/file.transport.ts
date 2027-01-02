// From Libraries
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// From Infrastructure
import { EMPTY_LOG_MESSAGE, LOG_FILE_EXTENSION, LOG_FILE_PREFIX } from "#src/infrastructure/observability/logging/pino/logging.constants.js";
import { formatLogRecord } from "#src/infrastructure/observability/logging/pino/logging.formatters.js";
import { parseLogChunk } from "#src/infrastructure/observability/logging/pino/logging.parsers.js";
import type { LoggerTransportConfig } from "#src/infrastructure/observability/logging/pino/logging.types.js";

const logFileNamePattern = new RegExp(`^${LOG_FILE_PREFIX}(\\d{4}-\\d{2}-\\d{2})${LOG_FILE_EXTENSION}$`);

const pad2 = (value: number): string => String(value).padStart(2, "0");

const formatDateKey = (timestamp: number): string => {
    const date = new Date(timestamp);
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
};

const getLogFilePath = (directoryPath: string, timestamp: number): string => {
    return path.join(directoryPath, `${LOG_FILE_PREFIX}${formatDateKey(timestamp)}${LOG_FILE_EXTENSION}`);
};

const ensureDirectoryExists = (directoryPath: string): void => {
    fs.mkdirSync(directoryPath, { recursive: true });
};

const pruneExpiredLogFiles = (directoryPath: string, retentionDays: number, referenceTimestamp: number): void => {
    const cutoffTimestamp = new Date(referenceTimestamp);
    cutoffTimestamp.setHours(0, 0, 0, 0);
    cutoffTimestamp.setDate(cutoffTimestamp.getDate() - (retentionDays - 1));

    const entries = fs.readdirSync(directoryPath, { withFileTypes: true });

    for (const entry of entries) {
        if (!entry.isFile()) continue;

        const match = logFileNamePattern.exec(entry.name);
        if (!match) continue;

        const matchedDateKey = match[1];
        if (!matchedDateKey) continue;

        const dateParts = matchedDateKey.split("-").map((value) => Number(value));
        const [year, month, day] = dateParts as [number, number, number];
        const fileTimestamp = new Date(year, month - 1, day).getTime();

        if (fileTimestamp < cutoffTimestamp.getTime()) {
            fs.rmSync(path.join(directoryPath, entry.name), { force: true });
        }
    }
};

export const createFileTransport = (
    config: LoggerTransportConfig & { directoryPath: string; retentionDays: number },
): { write: (chunk: string) => void } => {
    ensureDirectoryExists(config.directoryPath);
    pruneExpiredLogFiles(config.directoryPath, config.retentionDays, Date.now());

    let lastPrunedDateKey = formatDateKey(Date.now());

    return {
        write: (chunk: string): void => {
            const records = parseLogChunk(chunk);

            for (const record of records) {
                if (record.msg === EMPTY_LOG_MESSAGE) {
                    fs.appendFileSync(getLogFilePath(config.directoryPath, record.time), os.EOL, "utf8");
                    continue;
                }

                const formattedRecord = formatLogRecord(record, config.format, false);
                fs.appendFileSync(getLogFilePath(config.directoryPath, record.time), `${formattedRecord}${os.EOL}`, "utf8");

                const currentDateKey = formatDateKey(record.time);
                if (currentDateKey !== lastPrunedDateKey) {
                    pruneExpiredLogFiles(config.directoryPath, config.retentionDays, record.time);
                    lastPrunedDateKey = currentDateKey;
                }
            }
        },
    };
};
