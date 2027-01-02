export const CONFIRMATION_TOKEN_TYPES = {
    SIGNUP_CONFIRMATION: "SIGNUP_CONFIRMATION",
    RESET_PASSWORD_CONFIRMATION: "RESET_PASSWORD_CONFIRMATION",
    // EMAIL_CHANGE: "EMAIL_CHANGE",
    // INVITE: "INVITE",
    // TWO_FACTOR: "TWO_FACTOR",
} as const;

export type ConfirmationTokenType = (typeof CONFIRMATION_TOKEN_TYPES)[keyof typeof CONFIRMATION_TOKEN_TYPES];

export type ConfirmationToken = {
    id: string;
    userId: string;
    identityId: string;
    tokenHash: string;
    type: ConfirmationTokenType; // SIGNUP_CONFIRMATION, RESET_PASSWORD_CONFIRMATION, EMAIL_CHANGE, INVITE, TWO_FACTOR
    expiresAt: Date;
    usedAt: Date | null; // null dacă nu a fost folosit încă
    createdAt: Date;
    // modifiedAt: Date; // nu e necesar aici pentru că token-urile nu se actualizează, ci doar se marchează ca folosite prin setarea usedAt
};

export type NewConfirmationToken = Omit<ConfirmationToken, "id" | "createdAt">;
