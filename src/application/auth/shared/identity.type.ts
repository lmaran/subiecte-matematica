export type IdentityId = string;

export type IdentityProvider = "local" | "google" | "github" | "entra" | (string & {});

export type Identity = {
    id: IdentityId;
    userId: string;
    provider: IdentityProvider;
    providerUserId: string;
    email: string;
    emailVerified: boolean;
    passwordHash?: string;
    isActive: boolean;
    createdAt: Date;
    modifiedAt: Date;
};

export type NewIdentity = Omit<Identity, "id" | "createdAt" | "modifiedAt">;
