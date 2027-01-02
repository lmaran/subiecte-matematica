// From Web
import { prettyDetails } from "#web/shared/errors/web.error-helpers.js";
import { NOTIFICATION_TYPES, Notification } from "#web/shared/presenters/base-view-models/base.view-model.js";

// From Application
import { APPLICATION_ERROR_CODES } from "#application/shared/application.errors.js";

// From Shared
import { AppError } from "#shared/result/result.js";

export const formErrorNotificationHelper = { getFormErrorNotification };

// ============================================================================
// Helpers
// ============================================================================

function getFormErrorNotification(error?: AppError): Notification | undefined {
    if (!error) {
        return undefined;
    }

    if (error.code === APPLICATION_ERROR_CODES.FORM_VALIDATION_ERROR) {
        return undefined;
    }

    return {
        type: NOTIFICATION_TYPES.ERROR,
        message: error.message,
        code: error.code,
        ...(error.details && { details: error.details }),
        ...(error.devDetails !== undefined && { devDetails: prettyDetails(error.devDetails) }),
    };
}
