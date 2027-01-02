// From Libraries
import os from "node:os";

// From Infrastructure
import { EMPTY_LOG_MESSAGE } from "#src/infrastructure/observability/logging/pino/logging.constants.js";
import { formatLogRecord } from "#src/infrastructure/observability/logging/pino/logging.formatters.js";
import { parseLogChunk } from "#src/infrastructure/observability/logging/pino/logging.parsers.js";
import type { LoggerTransportConfig } from "#src/infrastructure/observability/logging/pino/logging.types.js";

const getConsoleWriter = (level: number): NodeJS.WriteStream => {
    return level >= 40 ? process.stderr : process.stdout;
};

export const createConsoleTransport = (config: LoggerTransportConfig): { write: (chunk: string) => void } => {
    return {
        write: (chunk: string): void => {
            const records = parseLogChunk(chunk);

            for (const record of records) {
                if (record.msg === EMPTY_LOG_MESSAGE) {
                    getConsoleWriter(record.level).write(os.EOL);
                    continue;
                }

                const formattedRecord = formatLogRecord(record, config.format, true);
                getConsoleWriter(record.level).write(`${formattedRecord}${os.EOL}`);
            }
        },
    };
};
