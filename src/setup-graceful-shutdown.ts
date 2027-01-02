/*
In Node.js, a graceful shutdown refers to the process of cleaning up resources and closing the application safely
(like closing database connections, stopping timers, flushing logs, etc.) when the application is terminating,
typically due to signals like SIGINT, SIGTERM, or an uncaught exception.

This is cross-cutting infrastructure logic and does not belong to a business layer.
*/
// From Libraries
import type { Server } from "node:http";

// From Infrastructure
import { closePostgresConnection } from "#infrastructure/database/postgres/postgres.client.js";
import { stopTemporaryFormStateCleanup } from "#infrastructure/database/postgres/temporary-form-state-cleanup.js";
import { logger } from "#infrastructure/observability/logging/pino/logger.js";

let server: Server | undefined;
let isShuttingDown = false;
const SHUTDOWN_TIMEOUT = 5 * 1000; // 5 seconds

// Închide serverul HTTP (oprește primirea de cereri noi)
const closeHttpServer = async (): Promise<void> => {
    const currentServer = server;

    if (!currentServer || !currentServer.listening) {
        return;
    }

    // Close idle Keep-Alive connections.
    currentServer.closeIdleConnections();

    await new Promise<void>((resolve, reject) => {
        currentServer.close((error) => {
            if (error) {
                logger.error(error, "❌ Eroare la oprirea serverului HTTP.");
                reject(error);
                return;
            }

            logger.info("✅ Serverul HTTP a fost oprit.");
            resolve();
        });
    });
};

const gracefulShutdown = async (signal: string): Promise<void> => {
    if (isShuttingDown) return; // Împiedică operațiuni multiple de shutdown

    isShuttingDown = true;

    logger.info("EMPTY_LINE");
    logger.info(`Semnalul ${signal} a inițializat procedura de shutdown...`);

    // Timeout de siguranță
    const shutdownTimeout = setTimeout(() => {
        logger.fatal("Timeout la graceful shutdown, forțez ieșirea...");
        process.exit(1); // ieșire cu eroare
    }, SHUTDOWN_TIMEOUT);

    try {
        // Stop accepting new HTTP requests and wait for active requests to finish.
        await closeHttpServer();

        stopTemporaryFormStateCleanup();
        await closePostgresConnection();

        clearTimeout(shutdownTimeout);

        logger.info("✅ Operațiunea de shutdown s-a finalizat cu succes.");
        logger.info("EMPTY_LINE");
        logger.info("EMPTY_LINE");

        process.exit(0); // ieșire cu succes
    } catch (error) {
        clearTimeout(shutdownTimeout);
        logger.error(error, "❌ Operațiunea de shutdown s-a finalizat cu eroare.");
        process.exit(1); // ieșire cu eroare
    }
};

// Handlers for signals (CTRL+C --> SIGINT, kill <PID> (fără parametri) --> SIGTERM)
const setupSignalHandlers = () => {
    const signals = ["SIGINT", "SIGTERM"] as const;

    signals.forEach((signal) => {
        process.on(signal, () => {
            void gracefulShutdown(signal);
        });
    });
};

// Safety net for the exception handler middleware. Express.js 5 can handle now exceptions thrown in async code.
const setupErrorHandlers = () => {
    process.on("uncaughtException", (error) => {
        logger.fatal(error, "Uncaught Exception.");
        void gracefulShutdown("uncaughtException");
    });

    process.on("unhandledRejection", (reason, promise) => {
        logger.fatal({ promise, reason }, "Unhandled Rejection.");
        void gracefulShutdown("unhandledRejection");
    });
};

export const setupGracefulShutdown = (srv: Server): void => {
    if (!server) server = srv;

    setupSignalHandlers();
    setupErrorHandlers();
};
