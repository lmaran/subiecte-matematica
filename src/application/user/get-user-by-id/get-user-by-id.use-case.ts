// From Application
import type { User } from "#application/user/shared/user.type.js";
import { getUserByIdSchema } from "#application/user/get-user-by-id/get-user-by-id.schema.js";
import { validate } from "#application/shared/validation/validator.js";

// From Infrastructure
import { userRepository } from "#infrastructure/database/postgres/repositories/user/user/user.repository.js";

// From Shared
import type { Result } from "#shared/result/result.js";

export const getUserByIdUseCase = (userId: string): Promise<Result<User | null>> => {
    // 3. Schema validation
    const validation = validate(getUserByIdSchema, { userId });
    if (!validation.success) return Promise.resolve(validation);

    // 5. Execute operation
    return userRepository.findOneById(userId);
};
