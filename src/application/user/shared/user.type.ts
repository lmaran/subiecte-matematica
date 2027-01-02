export type UserId = string;

export const USER_STATUSES = {
    ACTIVE: "active",
    PENDING: "pending",
    SUSPENDED: "suspended",
} as const;

export type UserStatus = (typeof USER_STATUSES)[keyof typeof USER_STATUSES];

export type User = {
    id: UserId;
    firstName: string;
    lastName: string;
    primaryEmail: string;
    status: UserStatus;
    createdAt: Date;
    modifiedAt: Date;
};

export type NewUser = Omit<User, "id" | "createdAt" | "modifiedAt">;
