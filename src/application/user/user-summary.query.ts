// From Application
import type { UserSummary } from "#application/user/shared/user-summary.type.js";
import { userSummarySchema } from "#application/user/user-summary/user-summary.schema.js";
import { userSummariesSchema } from "#application/user/user-summary/user-summaries.schema.js";
import { validate } from "#application/shared/validation/validator.js";

// From Infrastructure
import { userRepository } from "#infrastructure/database/postgres/repositories/user/user/user.repository.js";

// From Shared
import { ok, type Result } from "#shared/result/result.js";

export const getUserSummaryUseCase = async (userId: string): Promise<Result<UserSummary | null>> => {
    // 3. Schema validation
    const validation = validate(userSummarySchema, { userId });
    if (!validation.success) return validation;

    // 5. Execute operation
    const result = await userRepository.findOneById(userId);
    if (!result.success) return result;
    const user = result.data;
    return ok(
        user
            ? {
                  id: user.id,
                  firstName: user.firstName,
                  lastName: user.lastName,
                  primaryEmail: user.primaryEmail,
                  status: user.status,
              }
            : null,
    );
};

export const getUserSummariesUseCase = async (userIds: string[]): Promise<Result<UserSummary[]>> => {
    // 3. Schema validation
    const validation = validate(userSummariesSchema, { userIds });
    if (!validation.success) return validation;

    // 5. Execute operation
    if (userIds.length === 0) return ok([]);
    const result = await userRepository.findMany({ ids: [...new Set(userIds)] });
    if (!result.success) return result;
    return ok(
        result.data.users.map(({ id, firstName, lastName, primaryEmail, status }) => ({
            id,
            firstName,
            lastName,
            primaryEmail,
            status,
        })),
    );
};
