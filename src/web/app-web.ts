// From Libraries
import express from "express";
// import cookieParser from "cookie-parser";
import path from "node:path";

// From Web
// import { configureHandlebars } from "#web/handlebars.config.js";
import webRoutes from "#web/routes/web.route.js";
// import { validateCsrfToken } from "#web/middlewares/validate-csrf-token.middleware.js";
// import { setContext } from "#web/middlewares/set-context.middleware.js";
// import { setCsrfToken } from "#web/middlewares/set-csrf-token.middleware.js";
// import { notFoundMiddleware } from "#web/middlewares/not-found.middleware.js";
// import { globalErrorHandler } from "#web/middlewares/global-error-handler.middleware.js";

const app = express();

// VIEW ENGINE (Handlebars)
//
// configureHandlebars(app);

//
// STATIC (CSS, JS, imagini) - nu vrei autentificare aici, nici CSRF
//
app.use(express.static(path.join(import.meta.dirname, "public"), { index: false, redirect: false }));

app.use(["/_web/api", "/:organizationSlug/api"], (_req, res, next) => {
    res.locals.jsonResponse = true;
    next();
});

//
// PARSERS (trebuie primele)
//
// app.use(cookieParser());
app.use(express.urlencoded({ extended: true })); // body parser pentru form submit (x-www-form-urlencoded)
app.use(express.json());

//
// REQUEST CONTEXT (contează ordinea)
//
// app.use(setContext);

//
// CSRF PROTECTION (înainte de routes)
//
// app.use(setCsrfToken); // Make the CSRF token available to views via res.locals.
// app.use(validateCsrfToken); // Must follow setContext because token refresh can generate a new CSRF token.

//
// Routes
//
app.use("/", webRoutes);

//
// Not Found Middleware (404)
//
// app.use(notFoundMiddleware);

//
// Global Error Handler
//
// app.use(globalErrorHandler);

export default app;
