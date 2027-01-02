// From Libraries
import pg from "pg";
import type { Pool } from "pg";

// From Infrastructure
import config from "#infrastructure/runtime/config.js";
import { logger } from "#infrastructure/observability/logging/pino/logger.js";

let pool: Pool | undefined;

export const getPostgresPool = (): Pool => {
    if (pool) return pool;

    const { postgresHost, postgresPort, postgresDbName, postgresUser, postgresPassword } = config;
    if (!postgresHost || !postgresPort || !postgresDbName || !postgresUser || postgresPassword === undefined) {
        throw new Error("PostgreSQL connection configuration is incomplete.");
    }

    const port = Number(postgresPort);
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PostgreSQL port.");

    pool = new pg.Pool({
        host: postgresHost,
        port,
        database: postgresDbName,
        user: postgresUser,
        password: postgresPassword,
    });
    pool.on("error", (error) => logger.error(error, "Idle PostgreSQL connection failed."));
    return pool;
};

export const connectToPostgres = async (): Promise<void> => {
    await getPostgresPool().query("SELECT 1");
};

export const closePostgresConnection = async (): Promise<void> => {
    if (!pool) return;
    const current = pool;
    pool = undefined;
    await current.end();
};
