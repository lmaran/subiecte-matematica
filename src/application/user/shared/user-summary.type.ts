// From Application
import type { UserStatus } from "#application/user/shared/user.type.js";

export type UserSummary = {
    id: string;
    firstName: string;
    lastName: string;
    primaryEmail: string;
    status: UserStatus;
};
