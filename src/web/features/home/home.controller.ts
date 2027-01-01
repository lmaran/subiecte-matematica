// From Libraries
import { Request, Response } from "express";

// From Web
// import { controllerHelper } from "#web/shared/helpers/controller.helper.js";
// import { homeControllerHelper } from "#web/features/home/shared/home-controller.shared.js";
// import { takeFormState } from "#web/shared/helpers/temporary-form-state.helper.js";

// From Application
// import { ORGANIZATIONS_ERROR_CODES } from "#application/organization/shared/organizations.errors.js";

const getHomePage = async (req: Request, res: Response) => {
    const isAuthenticated = !!req.context?.user;

    res.locals.isAuthenticated = isAuthenticated;
    res.locals.user = req.context?.user;

    if (!isAuthenticated) {
        // const state = await takeFormState(req, res);
        // if (!state.success) {
        //     return controllerHelper.renderErrorPage(res, state.error);
        // }
        return res.render(
            "home/home-public",
            // state.data
            //     ? {
            //           toastNotification: { type: "error", title: "Operație eșuată", message: state.data.error.message },
            //       }
            //     : {},
        );
    }
    return res.render("home/home-private");
};

//     const recentCoursesResult = await homeControllerHelper.loadRecentCourses(req, res);
//     if (!recentCoursesResult.success) {
//         return controllerHelper.renderErrorPage(res, recentCoursesResult.error);
//     }

//     const state = await takeFormState<{ name?: string; slug?: string }>(req, res);
//     if (!state.success) {
//         return controllerHelper.renderErrorPage(res, state.error);
//     }
//     const error = state.data?.error;
//     const values = state.data?.values;
//     const isHomeForm =
//         typeof values?.name === "string" &&
//         typeof values?.slug === "string" &&
//         !(Array.isArray(res.locals.userOrganizations) && res.locals.userOrganizations.length > 0);
//     const validationErrors = { ...error?.validationErrors };
//     if (error?.code === ORGANIZATIONS_ERROR_CODES.ORGANIZATION_SLUG_ALREADY_EXISTS) {
//         validationErrors.slug = error.message;
//     }
//     const vm = homeControllerHelper.getPrivateHomeViewModel({
//         req,
//         res,
//         recentCourses: recentCoursesResult.data,
//         ...(isHomeForm && { request: { name: values.name!, slug: values.slug! } }),
//         ...(isHomeForm && error && { error: { ...error, validationErrors, showGeneralError: Object.keys(validationErrors).length === 0 } }),
//     });
//     return res.render("home/home-private", {
//         ...vm,
//         ...(!isHomeForm && error && { toastNotification: { type: "error", title: "Operație eșuată", message: error.message } }),
//     });
// };

export const homeController = {
    getHomePage,
};
