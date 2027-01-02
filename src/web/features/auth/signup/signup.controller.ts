// From Libraries
import { Request, Response } from "express";

// From Web
import { toStr } from "#web/shared/helpers/parse.js";
import { escapeHelper } from "#web/shared/helpers/escape.helper.js";
import { controllerHelper } from "#web/shared/helpers/controller.helper.js";
import { redirectWithFormState, takeFormState } from "#web/shared/helpers/temporary-form-state.helper.js";
import { logRecaptchaError } from "#web/features/auth/shared/recaptcha-error.helper.js";
import { SuccessViewModel } from "#web/shared/presenters/shared-presenter.type.js";
import { getSignupFormViewModel } from "#web/features/auth/signup/signup.presenter.js";

// From Application
import { signupUseCase } from "#application/auth/signup/signup.use-case.js";

// From Infrastructure
import config from "#infrastructure/runtime/config.js";
import { verifyRecaptcha } from "#src/infrastructure/integrations/captcha/recaptcha/recaptcha.service.js";

export type SignupRequest = {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
};

// GET /inregistrare
const signupGet = async (req: Request, res: Response) => {
    const { recaptchaSiteKey } = config;
    const formState = await takeFormState(req, res);
    if (!formState.success) return controllerHelper.renderErrorPage(res, formState.error);

    const vm = getSignupFormViewModel({
        recaptchaSiteKey,
        ...(formState.data && {
            request: {
                firstName: toStr(formState.data.values.firstName),
                lastName: toStr(formState.data.values.lastName),
                email: toStr(formState.data.values.email),
            },
            error: formState.data.error,
        }),
    });

    return res.render("auth/signup/signup-form", vm);
};

// POST /inregistrare
const signupPost = async (req: Request, res: Response) => {
    const { firstName, lastName, email, password, recaptchaToken } = req.body;
    const { isDevEnvironment } = config;

    const signupRequest: SignupRequest = {
        firstName: toStr(firstName).trim(),
        lastName: toStr(lastName).trim(),
        email: toStr(email).trim().toLowerCase(),
        password: toStr(password),
    };

    // Auth + Autz

    // Infra validation
    if (!isDevEnvironment) {
        const recaptchaResult = await verifyRecaptcha(recaptchaToken, "signup");

        if (!recaptchaResult.success) {
            logRecaptchaError(req, recaptchaResult.error);
            return redirectWithFormState(req, res, {
                values: { firstName: signupRequest.firstName, lastName: signupRequest.lastName, email: signupRequest.email },
                error: recaptchaResult.error,
            });
        }
    }

    const result = await signupUseCase({
        firstName: signupRequest.firstName,
        lastName: signupRequest.lastName,
        email: signupRequest.email,
        password: signupRequest.password,
    });

    if (!result.success) {
        return redirectWithFormState(req, res, {
            values: { firstName: signupRequest.firstName, lastName: signupRequest.lastName, email: signupRequest.email },
            error: result.error,
        });
    }

    return res.redirect(303, `/inregistrare/email-trimis?email=${encodeURIComponent(signupRequest.email)}`);
};

// GET /inregistrare/email-trimis?email=xxx
const emailSentGet = async (req: Request, res: Response) => {
    if (typeof req.query.email !== "string" || !req.query.email) return res.redirect(303, "/inregistrare");
    const safeEmail = escapeHelper.html(req.query.email); // Fiindcă vine pe url, poate fi modificat

    const successVM: SuccessViewModel = {
        title: "Verifică emailul",
        message: `Cererea a fost înregistrată cu succes! <strong>Link-ul de activare</strong> a fost trimis pe email la adresa <strong>${safeEmail}</strong>.`,
        details: "Dacă mesajul nu a sosit în câteva secunde, te rugăm să verifici și folder-ul spam!",
    };

    return res.render("success", successVM);
};

export const signupController = {
    signupGet,
    signupPost,
    emailSentGet,
};
