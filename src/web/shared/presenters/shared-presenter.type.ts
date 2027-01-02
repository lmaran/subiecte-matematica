// From Web
import { BaseDetailsViewModel } from "#web/shared/presenters/base-view-models/base-detail.view-model.js";

export type EntityJsonViewModel = BaseDetailsViewModel<{
    icon: string;
    entityIconClass: string;
    prettyJson: string;
    subtitle?: {
        typeLabel: string;
        createdBy: string;
        createdByDisplayName: string;
        modifiedAtConfluenceFormatted: string;
    };
}>;

export type ErrorViewModel = {
    title: string;
    code: string;
    message: string;
    details?: string;
    devDetails?: string;
};

export type SuccessViewModel = {
    title?: string;
    message: string;
    details?: string;
};
