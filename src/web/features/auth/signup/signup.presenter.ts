// From Web
import { viewModelHelper } from "#web/shared/helpers/view-model.helper.js";
import { BaseFormViewModel, FormField } from "#web/shared/presenters/base-view-models/base-form.view-model.js";
import { formErrorNotificationHelper } from "#web/shared/helpers/form-error-notification.helper.js";
import type { SignupRequest } from "#web/features/auth/signup/signup.controller.js";

// From Shared
import type { AppError } from "#shared/result/result.js";

type SignupFieldName = keyof SignupRequest;

type SignupFormViewModelInput = {
    request?: Partial<SignupRequest>;
    error?: AppError;
    recaptchaSiteKey: string | undefined;
};

type SignupFormViewModel = BaseFormViewModel<SignupFieldName> & {
    recaptchaSiteKey: string | undefined;
};

export const getSignupFormViewModel = (input: SignupFormViewModelInput): SignupFormViewModel => {
    const { request, error, recaptchaSiteKey } = input;

    // Presentation rules: field order is UI metadata, not a combined validation schema.
    const focusField = viewModelHelper.getFocusField(
        { lastName: true, firstName: true, email: true, password: true },
        error?.validationErrors,
        request,
    );

    const notification = formErrorNotificationHelper.getFormErrorNotification(error) ?? null;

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
    const fields: Record<SignupFieldName, FormField> = {
        firstName: {
            name: "firstName",
            label: "Prenume",
            type: "text",
            value: request?.["firstName"] ?? "",
            errorMessage: error?.validationErrors?.["firstName"] ?? null,
            hasFocus: "firstName" === focusField,
            isRequired: true,
        },

        lastName: {
            name: "lastName",
            label: "Nume",
            type: "text",
            value: request?.["lastName"] ?? "",
            errorMessage: error?.validationErrors?.["lastName"] ?? null,
            hasFocus: "lastName" === focusField,
            isRequired: true,
        },

        email: {
            name: "email",
            label: "Email",
            type: "email",
            value: request?.["email"] ?? "",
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
            title: "Crează cont",
            view: "form",
            breadcrumbs: [
                { label: "Acasă", url: "/" },
                { label: "Crează cont", isActive: true },
            ],
        },

        ...(notification && { notification }),

        form: {
            submitUrl: "/inregistrare",
            submitLabel: "Crează cont",
            method: "POST",
        },

        fields,

        recaptchaSiteKey,
    };
};
