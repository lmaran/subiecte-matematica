// From Libraries
import path from "node:path";

// From Infrastructure
import { DEFAULT_LOG_DIRECTORY_NAME, DEFAULT_LOG_RETENTION_DAYS } from "#src/infrastructure/observability/logging/pino/logging.constants.js";
import type { LoggerConfig } from "#src/infrastructure/observability/logging/pino/logging.types.js";

const logsDirectoryPath = path.resolve(import.meta.dirname, "../../../../../", DEFAULT_LOG_DIRECTORY_NAME);

export const LOGGER_CONFIG: LoggerConfig = {
    console: {
        level: (process.env.LOG_CONSOLE_LEVEL as LoggerConfig["console"]["level"]) || "info",
        format: "level-message",
    },
    file: {
        level: (process.env.LOG_FILE_LEVEL as LoggerConfig["file"]["level"]) || "trace",
        format: "timestamp-level-message",
        directoryPath: process.env.LOG_DIRECTORY_PATH || logsDirectoryPath,
        retentionDays: Number(process.env.LOG_RETENTION_DAYS) || DEFAULT_LOG_RETENTION_DAYS,
    },
};
