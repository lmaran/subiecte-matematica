// From Libraries
import { Request, Response, NextFunction } from "express";

// From Web
import { cookieHelper } from "#web/shared/helpers/cookie.helper.js";

// From Application
import { AUTH_ERROR_CODES } from "#application/auth/shared/auth.errors.js";
// import { organizationPathHelper } from "#application/shared/helpers/organization-path.helper.js";
import { renewAccessTokenUseCase } from "#application/auth/renew-access-token/renew-access-token.use-case.js";
// import { getOrganizationBySlugUseCase } from "#application/organization/organization-get-by-slug.query.js";
// import { listOrganizationsForActiveMembershipsUseCase } from "#application/organization/organization-context-memberships/organization-context-memberships.use-case.js";

// From Infrastructure
import { tokenService } from "#infrastructure/security/token.service.js";

// From Shared
import { ok, type Result } from "#shared/result/result.js";

const initializeRequestContext = (req: Request, res: Response): void => {
    req.context = {};
    res.locals.currentUrl = req.originalUrl;
};

const populateCurrentOrganization = async (req: Request, res: Response): Promise<Result<void>> => {
    const pathSegment = req.path.split("/")[1];

    if (!pathSegment) {
        return ok(undefined);
    }

    // const organizationSlug = organizationPathHelper.normalizeOrganizationSlug(pathSegment);

    // if (!organizationSlug || organizationSlug === "_web" || organizationPathHelper.isReservedOrganizationSlug(organizationSlug)) {
    //     return ok(undefined);
    // }

    // const organizationResult = await getOrganizationBySlugUseCase(organizationSlug);
    // if (!organizationResult.success) {
    //     return organizationResult;
    // }
    // if (!organizationResult.data) {
    //     return ok(undefined);
    // }

    // req.context.organization = {
    //     id: organizationResult.data.id,
    //     slug: organizationResult.data.slug,
    //     name: organizationResult.data.name,
    // };

    // res.locals.currentOrganization = organizationResult.data;
    // res.locals.currentOrganizationId = organizationResult.data.id;
    // res.locals.currentOrganizationSlug = organizationResult.data.slug;
    return ok(undefined);
};

// const setUserOrganizationsContext = async (res: Response, userId: string): Promise<Result<void>> => {
//     const organizationsResult = await listOrganizationsForActiveMembershipsUseCase(userId);
//     if (!organizationsResult.success) return organizationsResult;

//     const currentOrganizationSlug = res.locals.currentOrganizationSlug as string | undefined;

//     res.locals.userOrganizations = organizationsResult.data.map((organization) => ({
//         id: organization.id,
//         name: organization.name,
//         slug: organization.slug,
//         url: `/${organization.slug}`,
//         isActive: currentOrganizationSlug === organization.slug,
//     }));
//     return ok(undefined);
// };

const populateUserContext = async (req: Request, res: Response): Promise<Result<void>> => {
    res.locals.userOrganizations = [];

    const accessToken = req.cookies.access_token;
    const refreshToken = req.cookies.refresh_token;

    if (accessToken) {
        const payload = tokenService.verifyAccessToken(accessToken);

        if (payload) {
            req.context.user = payload;
            res.locals.user = payload;
            // return setUserOrganizationsContext(res, payload.id);
        }
    }

    if (!refreshToken) {
        return ok(undefined);
    }

    const result = await renewAccessTokenUseCase({ refreshToken });

    if (!result.success) {
        // A concurrent request may already have rotated the token; avoid logging the user out.
        if (result.error.code !== AUTH_ERROR_CODES.REFRESH_TOKEN_NOT_FOUND) {
            cookieHelper.authCookies.clear(res);
        }
        return ok(undefined);
    }

    const currentCsrfToken = req.cookies["XSRF-TOKEN"];

    const newCsrfToken = cookieHelper.authCookies.set(res, result.data.newAccessToken, result.data.newRefreshToken, currentCsrfToken);
    // CSRF middleware reads request cookies rather than the response's Set-Cookie header.
    req.cookies["XSRF-TOKEN"] = newCsrfToken;

    const authUser = tokenService.verifyAccessToken(result.data.newAccessToken);

    if (authUser) {
        req.context.user = authUser;
        res.locals.user = authUser;
        // return setUserOrganizationsContext(res, authUser.id);
    }
    return ok(undefined);
};

export const setContext = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    initializeRequestContext(req, res);
    const organizationResult = await populateCurrentOrganization(req, res);
    if (!organizationResult.success) {
        return next(organizationResult.error);
    }
    const userResult = await populateUserContext(req, res);
    if (!userResult.success) {
        return next(userResult.error);
    }
    return next();
};
