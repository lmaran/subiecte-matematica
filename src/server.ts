import app from "#src/app.js";
import { connectToPostgres } from "#infrastructure/database/postgres/postgres.client.js";
import { startTemporaryFormStateCleanup } from "#infrastructure/database/postgres/temporary-form-state-cleanup.js";
import { initMailgunClient } from "#infrastructure/integrations/email/mailgun/mailgun.client.js";
import { setupGracefulShutdown } from "#src/setup-graceful-shutdown.js";
import config from "#infrastructure/runtime/config.js";
import { logger } from "#infrastructure/observability/logging/pino/logger.js";
import type { Server } from "http";
import type { Express } from "express-serve-static-core";

export const startHttpServer = (application: Express, port = config.port): Promise<Server> => {
    return new Promise((resolve, reject) => {
        const server = application.listen(port, () => {
            logger.info(`✅ Aplicația a pornit pe portul ${port} (env=${config.env}, processID=${process.pid}).`);

            resolve(server);
        });

        server.once("error", reject);
    });
};

export const startApp = async (): Promise<void> => {
    try {
        await connectToPostgres();
        await startTemporaryFormStateCleanup();

        initMailgunClient();

        const server = await startHttpServer(app, config.port ?? 3000);

        if (config.isDevEnvironment) {
            const { createBrowserSync } = await import("#infrastructure/runtime/browser-sync.js");
            createBrowserSync(config.port).start();
        }

        setupGracefulShutdown(server);
    } catch (error) {
        logger.fatal(error, "❌ Eroare la inițializarea aplicației.");
        process.exit(1);
    }
};

await startApp();
