export type AuthUser = {
    id: string;
    identityId?: string;

    firstName: string;
    lastName: string;

    // context aplicație
    // organizationId?: string;
    // roles: string[];
};
