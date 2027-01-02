// From Libraries
import { Request, Response } from "express";

// From Web
import { toStr } from "#web/shared/helpers/parse.js";
import { getLoginFormViewModel } from "#web/features/auth/login/login.presenter.js";
import { cookieHelper } from "#web/shared/helpers/cookie.helper.js";
import { escapeHelper } from "#web/shared/helpers/escape.helper.js";
import { controllerHelper } from "#web/shared/helpers/controller.helper.js";
import { redirectWithFormState, takeFormState } from "#web/shared/helpers/temporary-form-state.helper.js";
import { logRecaptchaError } from "#web/features/auth/shared/recaptcha-error.helper.js";

// From Application
import { loginUseCase } from "#application/auth/login/login.use-case.js";

// From Infrastructure
import { tokenService } from "#infrastructure/security/token.service.js";
import config from "#infrastructure/runtime/config.js";
import { verifyRecaptcha } from "#src/infrastructure/integrations/captcha/recaptcha/recaptcha.service.js";

export type LoginRequest = {
    email: string;
    password: string;
};

// GET /autentificare
const loginGet = async (req: Request, res: Response) => {
    const { recaptchaSiteKey } = config;
    const formState = await takeFormState(req, res);
    if (!formState.success) return controllerHelper.renderErrorPage(res, formState.error);

    const safeStatus = escapeHelper.html(toStr(req.query.status));
    const safeEmail = escapeHelper.html(toStr(req.query.email));

    const loginRequest: LoginRequest = {
        email: formState.data ? toStr(formState.data.values.email) : toStr(safeEmail).trim().toLowerCase(),
        password: "",
    };

    const vm = getLoginFormViewModel({
        request: loginRequest,
        ...(req.query.status !== undefined && { status: safeStatus }),
        ...(formState.data && { error: formState.data.error }),
        recaptchaSiteKey,
    });

    return res.render("auth/login/login-form", vm);
};

// POST /autentificare
const loginPost = async (req: Request, res: Response) => {
    const { email, password, recaptchaToken } = req.body;
    const { isDevEnvironment } = config;

    const loginRequest: LoginRequest = {
        email: toStr(email).trim().toLowerCase(),
        password: toStr(password),
    };

    // Auth + Autz

    // Infra validation
    if (!isDevEnvironment) {
        const recaptchaResult = await verifyRecaptcha(recaptchaToken, "login");

        if (!recaptchaResult.success) {
            logRecaptchaError(req, recaptchaResult.error);
            return redirectWithFormState(req, res, {
                values: { email: loginRequest.email },
                error: recaptchaResult.error,
            });
        }
    }

    // DeviceId. Generat o singură dată, apoi persistat în cookie (pentru a putea face tracking pe device-uri, ștergere sesiuni etc.)
    let deviceId = cookieHelper.deviceCookie.get(req);

    if (!deviceId) {
        deviceId = tokenService.generateRandomUUID();
        cookieHelper.deviceCookie.set(res, deviceId);
    }

    // UserAgent (ex: Chrome pe Windows, Safari pe iPhone etc.)
    const userAgent = req.headers["user-agent"] || "unknown";

    // IpAddress
    // Dacă ai reverse proxy (NGINX, Cloudflare):
    //   - folosește header, cu fallback: req.socket.remoteAddress
    //   - în app.ts, setează app.set("trust proxy", true) pentru a te asigura că Express știe să se uite în header pentru IP
    const ipAddress = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() || req.socket.remoteAddress || "unknown";

    const result = await loginUseCase({
        email: loginRequest.email,
        password: loginRequest.password,

        deviceId,
        userAgent,
        ipAddress,
    });

    if (!result.success) {
        return redirectWithFormState(req, res, {
            values: { email: loginRequest.email },
            error: result.error,
        });
    }

    const currentCsrfToken = req.cookies["XSRF-TOKEN"];
    cookieHelper.authCookies.set(res, result.data.accessToken, result.data.refreshToken, currentCsrfToken);

    return res.redirect(303, "/");
};

export const loginController = {
    loginGet,
    loginPost,
};
