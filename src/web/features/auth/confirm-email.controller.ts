// From Libraries
import { Request, Response } from "express";

// From Web
import { authWebErr, AUTH_WEB_ERROR_CODES } from "#web/features/auth/shared/auth.errors.js";
import { controllerHelper } from "#web/shared/helpers/controller.helper.js";

// From Application
import { confirmEmailUseCase } from "#application/auth/confirm-email/confirm-email.use-case.js";

// GET /confirma-email?token=xxx
const confirmEmailGet = async (req: Request, res: Response) => {
    const token = req.query.token as string;

    if (!token) {
        const error = authWebErr(AUTH_WEB_ERROR_CODES.AUTH_CONFIRM_EMAIL_INVALID_TOKEN).error;
        return controllerHelper.renderErrorPage(res, error);
    }

    const result = await confirmEmailUseCase({ token });

    if (!result.success) {
        return controllerHelper.renderErrorPage(res, result.error);
    }

    return res.render("success", {
        title: "Email confirmat",
        message: "Adresa de email a fost confirmată, iar contul a fost activat.",
    });
};

export const confirmEmailController = {
    confirmEmailGet,
};
