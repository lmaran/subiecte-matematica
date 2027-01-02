// From Infrastructure
import type { LogLevelName } from "#src/infrastructure/observability/logging/pino/logging.types.js";

export const EMPTY_LOG_MESSAGE = "EMPTY_LINE";

export const LOG_FILE_PREFIX = "log-";
export const LOG_FILE_EXTENSION = ".txt";
export const DEFAULT_LOG_RETENTION_DAYS = 7;
export const DEFAULT_LOG_DIRECTORY_NAME = "logs";

export const LOG_LEVEL_LABELS: Record<LogLevelName, string> = {
    trace: "TRACE",
    debug: "DEBUG",
    info: "INFO",
    warn: "WARN",
    error: "ERROR",
    fatal: "FATAL",
};

export const LOG_LEVEL_COLORS: Record<LogLevelName, string> = {
    trace: "\x1b[90m",
    debug: "\x1b[34m",
    info: "\x1b[32m",
    warn: "\x1b[33m",
    error: "\x1b[31m",
    fatal: "\x1b[37;41m",
};

export const ANSI_RESET = "\x1b[0m";
