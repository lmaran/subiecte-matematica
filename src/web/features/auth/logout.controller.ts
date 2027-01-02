// From Libraries
import { Request, Response } from "express";

// From Web
import { cookieHelper } from "#web/shared/helpers/cookie.helper.js";

// From Application
import { logoutAllUseCase, logoutUseCase } from "#application/auth/logout/logout.use-case.js";

// POST /deconectare (logout de pe device-ul curent)
const logout = async (req: Request, res: Response) => {
    const refreshToken = req.cookies.refresh_token;

    if (refreshToken) {
        await logoutUseCase({ refreshToken });
    }

    cookieHelper.authCookies.clear(res);

    return res.redirect(303, "/autentificare");
};

// POST /deconectare-toate (logout de pe toate device-urile)
const logoutAll = async (req: Request, res: Response) => {
    const refreshToken = req.cookies.refresh_token;

    if (refreshToken) {
        await logoutAllUseCase({ refreshToken });
    }

    cookieHelper.authCookies.clear(res);

    return res.redirect(303, "/autentificare");
};

export const logoutController = {
    logout,
    logoutAll,
};
