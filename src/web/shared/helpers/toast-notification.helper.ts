// From Libraries
import { Request, Response } from "express";

// From Infrastructure
import config from "#infrastructure/runtime/config.js";

const TOAST_NOTIFICATION_COOKIE = "web_toast_notification";

const TOAST_COOKIE_OPTIONS = {
    httpOnly: true,
    sameSite: "strict" as const,
    secure: config.env === "production",
    path: "/",
};

export type ToastNotification = {
    type: "success" | "info" | "warning" | "error";
    title: string;
    message: string;
    url?: string;
    urlText?: string;
    delay?: number;
    autohide?: boolean;
};

export const toastNotificationHelper = { setToastNotification, takeToastNotification };

// ============================================================================
// Helpers
// ============================================================================

function encodeToastNotification(value: ToastNotification): string {
    return Buffer.from(JSON.stringify(value), "utf8").toString("base64url");
}

function decodeToastNotification(value: string): ToastNotification | undefined {
    try {
        const parsed = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));

        if (typeof parsed !== "object" || !parsed) {
            return undefined;
        }

        if (typeof parsed.type !== "string" || typeof parsed.title !== "string" || typeof parsed.message !== "string") {
            return undefined;
        }

        return parsed as ToastNotification;
    } catch {
        return undefined;
    }
}

function setToastNotification(res: Response, notification: ToastNotification): void {
    res.cookie(TOAST_NOTIFICATION_COOKIE, encodeToastNotification(notification), {
        ...TOAST_COOKIE_OPTIONS,
        maxAge: 60 * 1000,
    });
}

function takeToastNotification(req: Request, res: Response): ToastNotification | undefined {
    const rawValue = req.cookies?.[TOAST_NOTIFICATION_COOKIE];

    res.clearCookie(TOAST_NOTIFICATION_COOKIE, TOAST_COOKIE_OPTIONS);

    if (typeof rawValue !== "string" || !rawValue.trim()) {
        return undefined;
    }

    return decodeToastNotification(rawValue);
}
