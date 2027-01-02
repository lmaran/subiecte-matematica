// From Libraries
import { Response } from "express";

// From Web
import { getHttpCode } from "#web/shared/errors/error-type-details.js";
import { getErrorViewModel } from "#web/shared/presenters/error.presenter.js";

// From Shared
import { AppError } from "#shared/result/result.js";

const renderErrorPage = (res: Response, error: AppError) => {
    const httpCode = getHttpCode(error.type);
    const errorVM = getErrorViewModel(error);
    return res.status(httpCode).render("error", errorVM);
};

export const controllerHelper = { renderErrorPage };
