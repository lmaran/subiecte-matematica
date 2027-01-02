// From Application
import { deleteUserForSignupCompensationSchema } from "#application/user/delete-user-for-signup-compensation/delete-user-for-signup-compensation.schema.js";
import { validate } from "#application/shared/validation/validator.js";

// From Infrastructure
import { userRepository } from "#infrastructure/database/postgres/repositories/user/user/user.repository.js";

// From Shared
import type { Result } from "#shared/result/result.js";

export const deleteUserForSignupCompensationUseCase = (userId: string): Promise<Result<boolean>> => {
    // 3. Schema validation
    const validation = validate(deleteUserForSignupCompensationSchema, { userId });
    if (!validation.success) return Promise.resolve(validation);

    // 5. Execute operation
    return userRepository.deleteById(userId);
};
