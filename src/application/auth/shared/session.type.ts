export type Session = {
    id: string;

    refreshTokenHash: string; // nu salvăm token-uri în clar
    userId: string;
    identityId?: string;

    deviceId: string;
    userAgent?: string;
    ipAddress?: string;

    expiresAt: Date;
    createdAt: Date;
};

export type NewSession = Omit<Session, "id" | "createdAt">;
