// From Libraries
import pino from "pino";

// From Infrastructure
import { LOGGER_CONFIG } from "#src/infrastructure/logging/pino/logging.config.js";
import { createConsoleTransport } from "#infrastructure/logging/pino/console.transport.js";
import { createFileTransport } from "#src/infrastructure/logging/pino/file.transport.js";

const createLoggerStream = () => {
    return pino.multistream(
        [
            {
                stream: createConsoleTransport(LOGGER_CONFIG.console),
                level: LOGGER_CONFIG.console.level,
            },
            {
                stream: createFileTransport(LOGGER_CONFIG.file),
                level: LOGGER_CONFIG.file.level,
            },
        ],
        {
            dedupe: false,
        },
    );
};

export const logger = pino(
    {
        level: "trace",
        timestamp: pino.stdTimeFunctions.epochTime,
        serializers: {
            err: pino.stdSerializers.err,
        },
    },
    createLoggerStream(),
);

export default logger;
