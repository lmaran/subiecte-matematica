// From Libraries
import type { Request, Response } from "express";
import { validate as validateUuid, version as uuidVersion } from "uuid";

// From Web
import { controllerHelper } from "#web/shared/helpers/controller.helper.js";

// From Application
import { createTemporaryFormStateUseCase, invalidTemporaryFormState, takeTemporaryFormStateUseCase } from "#application/form/temporary-form-state/temporary-form-state/temporary-form-state.use-case.js";
import type { FormValues, TemporaryFormState } from "#application/form/temporary-form-state/shared/temporary-form-state.type.js";

// From Infrastructure
import config from "#infrastructure/runtime/config.js";

// From Shared
import { err, ok, type AppError, type Result } from "#shared/result/result.js";

export type { FormValue, FormValues, TemporaryFormState } from "#application/form/temporary-form-state/shared/temporary-form-state.type.js";

const QUERY_KEY = "formState";
const COOKIE_PREFIX = "prg_state_";
const cookieOptions = () => ({ httpOnly: true, secure: config.env === "production", sameSite: "lax" as const, path: "/" });

const localUrl = (url: unknown): URL | null => {
    if (typeof url !== "string" || !url.startsWith("/") || url.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(url)) return null;
    try {
        const parsed = new URL(url, "https://local.invalid");
        return parsed.origin === "https://local.invalid" ? parsed : null;
    } catch {
        return null;
    }
};

export const redirectWithFormState = async (
    req: Request,
    res: Response,
    input: { values: FormValues; error: AppError; redirectUrl?: string },
): Promise<Response> => {
    const target = localUrl(input.redirectUrl ?? req.originalUrl);
    if (!target) {
        controllerHelper.renderErrorPage(res, invalidTemporaryFormState());
        return res;
    }

    const result = await createTemporaryFormStateUseCase({
        path: target.pathname,
        userId: req.context?.user?.id ?? null,
        values: input.values,
        error: input.error,
    });
    if (!result.success) {
        controllerHelper.renderErrorPage(res, result.error);
        return res;
    }

    res.cookie(COOKIE_PREFIX + result.data.id, result.data.secret, { ...cookieOptions(), maxAge: result.data.maxAge });
    target.searchParams.set(QUERY_KEY, result.data.id);
    res.redirect(303, `${target.pathname}${target.search}${target.hash}`);
    return res;
};

export const takeFormState = async <T = FormValues>(req: Request, res: Response): Promise<Result<TemporaryFormState<T> | null>> => {
    const url = localUrl(req.originalUrl);
    if (!url || url.searchParams.getAll(QUERY_KEY).length !== 1) return ok(null);
    const id = url.searchParams.get(QUERY_KEY);
    if (!id || !validateUuid(id) || uuidVersion(id) !== 7) return ok(null);
    const secret: unknown = req.cookies?.[COOKIE_PREFIX + id];
    if (typeof secret !== "string" || !/^[a-f0-9]{64}$/.test(secret)) return ok(null);

    const result = await takeTemporaryFormStateUseCase({
        id,
        secret,
        path: url.pathname,
        userId: req.context?.user?.id ?? null,
    });
    if (!result.success) return err(result.error);
    if (!result.data) return ok(null);
    res.clearCookie(COOKIE_PREFIX + id, cookieOptions());
    res.set("Cache-Control", "no-store");
    return ok(result.data as TemporaryFormState<T>);
};
