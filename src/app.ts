import express from "express";
import crypto from "crypto";
import config from "#infrastructure/runtime/config.js";
import webApp from "#web/app-web.js";
// import apiApp from "#api/app-api.js";

const app = express();

// Middleware-uri comune (ex: request-id, logging)
app.use((req, res, next) => {
    req.headers["x-request-id"] ||= crypto.randomUUID();
    res.locals.isDevEnvironment = config.isDevEnvironment;
    next();
});

// Sub-apps
// app.use("/api", apiApp);
app.use("/", webApp);

export default app;
