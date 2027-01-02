// From Web
import { getErrorViewTitle, HttpCode } from "#web/shared/errors/http-codes.js";
import { getHttpCode } from "#web/shared/errors/error-type-details.js";
import { prettyDetails } from "#web/shared/errors/web.error-helpers.js";
import { ErrorViewModel } from "#web/shared/presenters/shared-presenter.type.js";

// From Infrastructure
import config from "#infrastructure/runtime/config.js";

// From Shared
import { AppError } from "#shared/result/result.js";

export const getErrorViewModel = (error: AppError): ErrorViewModel => {
    const httpCode = getHttpCode(error.type);

    const devDetails = config.isDevEnvironment ? prettyDetails(error.devDetails) : undefined;

    return {
        title: getErrorViewTitle(httpCode),
        code: error.code,
        message: error.message,
        ...(error.details && { details: error.details }),
        ...(devDetails && { devDetails }),
    };
};
