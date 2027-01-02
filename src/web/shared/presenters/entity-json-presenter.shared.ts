// From Web
import type { Breadcrumb } from "#web/shared/presenters/base-view-models/base.view-model.js";
import { prettyJsonHelper } from "#web/shared/helpers/pretty-json.helper.js";
import type { EntityJsonViewModel } from "#web/shared/presenters/shared-presenter.type.js";

export const getEntityJsonViewModel = (input: {
    title: string;
    breadcrumbs: Breadcrumb[];
    entity: unknown;
    icon: string;
    entityIconClass: string;
    subtitle?: {
        typeLabel: string;
        createdBy: string;
        createdByDisplayName: string;
        modifiedAt: Date;
    };
}): EntityJsonViewModel => ({
    meta: {
        title: input.title,
        view: "details",
        breadcrumbs: [...input.breadcrumbs, { label: "json", isActive: true }],
    },

    data: {
        icon: input.icon,
        entityIconClass: input.entityIconClass,
        prettyJson: prettyJsonHelper.getPrettyJson(input.entity),
        ...(input.subtitle
            ? {
                  subtitle: {
                      typeLabel: input.subtitle.typeLabel,
                      createdBy: input.subtitle.createdBy,
                      createdByDisplayName: input.subtitle.createdByDisplayName,
                      modifiedAtConfluenceFormatted: formatDateTimeForConfluenceLine(input.subtitle.modifiedAt),
                  },
              }
            : {}),
    },
});

function padToTwoDigits(value: number): string {
    return value.toString().padStart(2, "0");
}

function formatDateTimeForConfluenceLine(value: Date): string {
    const year = value.getFullYear();
    const month = padToTwoDigits(value.getMonth() + 1);
    const day = padToTwoDigits(value.getDate());

    return `${year}-${month}-${day}`;
}
