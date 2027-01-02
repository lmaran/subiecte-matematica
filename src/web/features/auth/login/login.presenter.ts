// From Web
import { viewModelHelper } from "#web/shared/helpers/view-model.helper.js";
import type { BaseFormViewModel, FormField } from "#web/shared/presenters/base-view-models/base-form.view-model.js";
import { NOTIFICATION_TYPES } from "#web/shared/presenters/base-view-models/base.view-model.js";
import { formErrorNotificationHelper } from "#web/shared/helpers/form-error-notification.helper.js";
import type { Notification } from "#web/shared/presenters/base-view-models/base.view-model.js";
import { LoginRequest } from "#web/features/auth/login/login.controller.js";

// From Application
import { loginSchema } from "#application/auth/login/login.schema.js";

// From Shared
import type { AppError } from "#shared/result/result.js";

type LoginFieldName = keyof LoginRequest;

type LoginFormViewModelInput = {
    request?: Partial<LoginRequest>;
    error?: AppError;
    status?: string;
    email?: string;
    recaptchaSiteKey?: string | undefined;
};

type LoginFormViewModel = BaseFormViewModel<LoginFieldName> & {
    status?: string;
    email?: string;
    recaptchaSiteKey?: string | undefined;
};

export const getLoginFormViewModel = (input: LoginFormViewModelInput): LoginFormViewModel => {
    const { request, error, status, email, recaptchaSiteKey } = input;

    const focusField = viewModelHelper.getFocusField({ email: loginSchema.email, password: loginSchema.password }, error?.validationErrors, request);

    let notification: Notification | undefined = undefined;

    if (status === "activated") {
        notification = {
            type: NOTIFICATION_TYPES.SUCCESS,
            message: "Contul a fost activat. Te poți autentifica",
        };
    }

    if (status === "password-changed") {
        notification = {
            type: NOTIFICATION_TYPES.SUCCESS,
            message: "Parola a fost schimbată cu succes. Autentifică-te din nou cu noua parolă",
        };
    }

    if (status === "password-reset") {
        notification = {
            type: NOTIFICATION_TYPES.SUCCESS,
            message: "Parola a fost resetată cu succes. Autentifică-te din nou cu noua parolă",
        };
    }

    if (status === "require-authentication") {
        notification = {
            type: NOTIFICATION_TYPES.ERROR,
            message: "Pagina cerută necesită autentificare.",
        };
    }

    if (error) {
        notification = formErrorNotificationHelper.getFormErrorNotification(error);
    }

    // Dacă nu declari tipul, TypeScript face type inference, iar pentru proprietatea type deduce că este de tip "string" (când noi l-am declarat să fie exact una dintre valorile "text" | "email" | "password" | "number")
    // TODO: Pe viitor, construiește un signup-form.ui-schema.ts pentru rendering. Presenterul va combina validation schema cu ui schema. Ex:
    /*
        export const signupFormUiSchema = {
            firstName: {
                label: "Prenume",
                control: "input",
                inputType: "text", // email, password
                order: 1,
                hasFocus: true,
                hidden: false // html Attribute
                icon, placeholder, sectionTitle, tab, tooltip etc
            }, ...
        } as const;
    */
    const fields: Record<LoginFieldName, FormField> = {
        email: {
            name: "email",
            label: "Email",
            type: "text",
            value: request?.["email"] ?? email ?? "",
            errorMessage: error?.validationErrors?.["email"] ?? null,
            hasFocus: "email" === focusField,
            isRequired: true,
        },

        password: {
            name: "password",
            label: "Parola",
            type: "password",
            value: "",
            errorMessage: error?.validationErrors?.["password"] ?? null,
            hasFocus: "password" === focusField,
            isRequired: true,
        },
    };

    return {
        meta: {
            title: "Login",
            view: "form",
            breadcrumbs: [
                { label: "Acasă", url: "/" },
                { label: "Login", isActive: true },
            ],
        },

        ...(notification && { notification }),

        form: {
            submitUrl: "/autentificare",
            submitLabel: "Autentifică-te",
            method: "POST",
        },

        fields,
        recaptchaSiteKey,
    };
};
