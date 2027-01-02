// From Web
import { BaseViewModel } from "#web/shared/presenters/base-view-models/base.view-model.js";

export type Pagination = {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
};

export type BaseListViewModel<TItem> = BaseViewModel & {
    data: {
        items: TItem[];

        pagination?: Pagination;

        filters?: {
            [key: string]: string | number | boolean | undefined;
        };
    };
};
