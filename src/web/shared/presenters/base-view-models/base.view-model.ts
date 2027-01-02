// From Shared
import { AppError } from "#shared/result/result.js";

export type Breadcrumb = {
    label: string;
    url?: string;
    isActive?: boolean;
    title?: string;
};

export type Meta = {
    title: string;
    view: "form" | "list" | "details";

    breadcrumbs?: Breadcrumb[];

    actions?: {
        canCreate?: boolean;
        canEdit?: boolean;
        canDelete?: boolean;
        canExport?: boolean;
    };

    state?: {
        activeTab?: string;
        isLoading?: boolean;
    };
};

// Keep them as lowercase, so that they can be used in CSS classes (e.g. .alert-success)
export const NOTIFICATION_TYPES = {
    SUCCESS: "success",
    ERROR: "danger",
    WARNING: "warning",
    INFO: "info",
} as const; // Fără as const, TypeScript inferă tipul, deci NotificationType devine string (și mă lasă sa pun orice)

export type NotificationType = (typeof NOTIFICATION_TYPES)[keyof typeof NOTIFICATION_TYPES]; // "SUCCESS" | "ERROR" | ...

export type Notification = {
    type: NotificationType;
    message: string;
    details?: string; // Optional, can contain HTML (e.g. for links)
    code?: string;
    devDetails?: unknown;
};

export type BaseViewModel = {
    meta?: Meta;
    pageTitle?: string;
    notification?: Notification;
    canWrite?: boolean;
    error?: AppError;
};
