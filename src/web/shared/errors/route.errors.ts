// From Web
import { createWebErrorFactory, type WebErrorCodeDetail, type WebErrorFactory } from "#web/shared/errors/web-error.factory.js";

// From Shared
import { ERROR_TYPES } from "#shared/errors/error-types.js";

export const ROUTE_WEB_ERROR_CODES = {
    ROUTE_NOT_FOUND: "ROUTE_NOT_FOUND",
} as const;

export type RouteWebErrorCode = (typeof ROUTE_WEB_ERROR_CODES)[keyof typeof ROUTE_WEB_ERROR_CODES];

export const ROUTE_WEB_ERROR_CODE_DETAILS: Record<RouteWebErrorCode, WebErrorCodeDetail> = {
    ROUTE_NOT_FOUND: { message: "Pagină negăsită", type: ERROR_TYPES.NOT_FOUND_ERROR },
};

export const routeWebErr: WebErrorFactory<RouteWebErrorCode> = createWebErrorFactory(ROUTE_WEB_ERROR_CODE_DETAILS);
