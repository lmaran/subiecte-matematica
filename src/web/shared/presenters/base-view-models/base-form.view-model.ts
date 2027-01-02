// From Web
import { BaseViewModel } from "#web/shared/presenters/base-view-models/base.view-model.js";

export type FormField = {
    name: string;
    label: string;
    type: "text" | "email" | "password" | "number" | "checkbox";
    value?: string | boolean;
    hint?: string;

    // ui
    isRequired?: boolean;
    // hasError?: boolean; // nu e necesar, derivă din errorMessage
    hasFocus?: boolean;
    errorMessage?: string | null;
};

export type BaseFormViewModel<TFields extends string> = BaseViewModel & {
    form: {
        submitUrl: string;
        submitLabel: string;
        method: "POST" | "PUT";
    };

    fields: Record<TFields, FormField>;
};
