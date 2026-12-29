// If we start the application with the flag --env-file=.env, Node.js will load all the variables from the .env file into the process.env object.
// So, starting with Node 20.6.0, we no longer need to use a library like "dotenv"

type Env = "development" | "production" | "test" | "noenv";

interface Config {
    port: number;
    env: Env;
    // deploymentSlot: string;
    // externalRootUrl: string;

    // var1: string;
    // //  session_secret: string;
    // loginCookieMaxAge: number; // seconds

    // accessTokenSecret: string; // un random string folosit pentru semnarea JWT-urilor
    // accessTokenExpiresInMs: number; // milliseconds
    // refreshTokenSecret: string; // un random string folosit pentru semnarea JWT-urilor
    // refreshTokenExpiresInMs: number; // milliseconds

    // signupConfirmTokenExpiresInMs: number; // milliseconds
    // resetPasswordConfirmTokenExpiresInMs: number; // milliseconds

    // postgresHost: string | undefined;
    // postgresPort: string | undefined;
    // postgresDbName: string | undefined;
    // postgresUser: string | undefined;
    // postgresPassword: string | undefined;

    // azureBlobStorageConnectionString: string | undefined;
    // azureBlobStorageAccountName: string | undefined;
    // azureBlobStorageContainerNameForCustomerFiles: string | undefined;

    // recaptchaProjectId: string | undefined;
    // recaptchaSiteKey: string | undefined;
    // recaptchaApiKey: string | undefined;

    // mailgunDomain: string | undefined;
    // mailgunKey: string | undefined;
    // defaultEmailFrom: string;

    // qdrantApiKey: string | undefined;

    // openaiApiKey: string | undefined;

    // secret1: string | undefined;

    // isDevEnvironment: boolean;
}

const config: Config = {
    port: Number(process.env.PORT) || 1424,
    env: (process.env.NODE_ENV as Env) || "noenv",
    // deploymentSlot: process.env.DEPLOYMENT_SLOT || "noslot",
    // externalRootUrl: process.env.EXTERNAL_ROOT_URL || "https://docupedia.ro",

    // var1: process.env.VAR1 || "var1_default",

    // // session_secret: "node-fullstack-secret",
    // loginCookieMaxAge: 60 * 60 * 24, // (1 day; in seconds),

    // accessTokenSecret: "access-token-secret",
    // accessTokenExpiresInMs: 1000 * 60 * 15, // (15 minutes; in milliseconds),
    // refreshTokenSecret: "refresh-token-secret",
    // refreshTokenExpiresInMs: 1000 * 60 * 60 * 24 * 30, // (30 days; in milliseconds),

    // signupConfirmTokenExpiresInMs: 1000 * 60 * 60, // (1 hour; in milliseconds),
    // resetPasswordConfirmTokenExpiresInMs: 1000 * 60 * 15, // (15 minutes; in milliseconds),

    // postgresHost: process.env.POSTGRES_HOST,
    // postgresPort: process.env.POSTGRES_PORT,
    // postgresDbName: process.env.POSTGRES_DB_NAME,
    // postgresUser: process.env.POSTGRES_USER,
    // postgresPassword: process.env.POSTGRES_PASSWORD,

    // azureBlobStorageConnectionString: process.env.AZURE_BLOB_STORAGE_CONNECTION_STRING,
    // azureBlobStorageAccountName: process.env.AZURE_BLOB_STORAGE_ACCOUNT_NAME,
    // azureBlobStorageContainerNameForCustomerFiles: process.env.AZURE_BLOB_STORAGE_CONTAINER_NAME_FOR_CUSTOMER_FILES,

    // recaptchaProjectId: process.env.RECAPTCHA_PROJECT_ID,
    // recaptchaSiteKey: process.env.RECAPTCHA_SITE_KEY,
    // recaptchaApiKey: process.env.RECAPTCHA_API_KEY,

    // mailgunDomain: process.env.MAILGUN_DOMAIN,
    // mailgunKey: process.env.MAILGUN_KEY,
    // defaultEmailFrom: process.env.DEFAULT_EMAIL_FROM || "Docupedia <noreply@matemaraton.ro>",

    // qdrantApiKey: process.env.QDRANT_API_KEY,

    // openaiApiKey: process.env.OPENAI_API_KEY,

    // secret1: process.env.SECRET1,

    // isDevEnvironment: process.env.NODE_ENV === "development",
};

export default config;
