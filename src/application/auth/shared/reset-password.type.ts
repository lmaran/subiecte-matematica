export type ResetPasswordToken = {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
};
