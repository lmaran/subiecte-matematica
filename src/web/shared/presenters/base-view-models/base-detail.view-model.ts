// From Web
import { BaseViewModel } from "#web/shared/presenters/base-view-models/base.view-model.js";

export type BaseDetailsViewModel<TData> = BaseViewModel & {
    data: TData;
};
