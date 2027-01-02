// From Infrastructure
import { DATABASE_INFRA_ERROR_CODES, databaseInfraErr } from "#infrastructure/database/postgres/database.errors.js";

// From Shared
import type { AppError, Err } from "#shared/result/result.js";

export const uniqueViolation = (error: unknown): Err<AppError> | undefined => {
    if (!(error instanceof Error) || !("code" in error) || error.code !== "23505" || !("constraint" in error)) return undefined;
    switch (error.constraint) {
        case "organizations_slug_unique":
        case "categories_organization_slug_unique":
        case "courses_organization_slug_unique":
        case "lessons_organization_slug_unique":
            return databaseInfraErr(DATABASE_INFRA_ERROR_CODES.POSTGRES_DUPLICATE_SLUG, undefined, undefined, error);
        case "courses_organization_code_unique":
        case "exercises_organization_code_unique":
            return databaseInfraErr(DATABASE_INFRA_ERROR_CODES.POSTGRES_DUPLICATE_CODE, undefined, undefined, error);
        default:
            return undefined;
    }
};
