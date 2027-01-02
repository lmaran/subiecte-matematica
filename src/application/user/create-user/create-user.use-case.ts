// From Application
import { type User, USER_STATUSES, UserStatus } from "#application/user/shared/user.type.js";
import { validate } from "#application/shared/validation/validator.js";
import { createUserSchema } from "#application/user/create-user/create-user.schema.js";
import { USER_ERROR_CODES, userAppErr } from "#application/user/shared/user.errors.js";

// From Infrastructure
import { userRepository } from "#infrastructure/database/postgres/repositories/user/user/user.repository.js";
import { DATABASE_INFRA_ERROR_CODES } from "#infrastructure/database/postgres/database.errors.js";

// From Shared
import type { Result } from "#shared/result/result.js";

// Types

export type CreateUserInput = {
    firstName: string;
    lastName: string;
    primaryEmail: string;
    status?: UserStatus;
};

// Use-case

export const createUserUseCase = async (input: CreateUserInput): Promise<Result<User>> => {
    // 1. Normalize
    const newUser = {
        firstName: typeof input.firstName === "string" ? input.firstName.trim() : input.firstName,
        lastName: typeof input.lastName === "string" ? input.lastName.trim() : input.lastName,
        primaryEmail: typeof input.primaryEmail === "string" ? input.primaryEmail.trim().toLowerCase() : input.primaryEmail,
        status: input.status === undefined ? USER_STATUSES.ACTIVE : input.status,
    };

    // 3. Schema validation
    const validationResult = validate(createUserSchema, newUser);
    if (!validationResult.success) return validationResult;

    // 4. Business validation
    // Check if an user already exists for this email
    const existingUserResult = await userRepository.findOneByPrimaryEmail(newUser.primaryEmail);
    if (!existingUserResult.success) return existingUserResult;

    if (existingUserResult.data) {
        return userAppErr(USER_ERROR_CODES.USER_PRIMARY_EMAIL_ALREADY_EXISTS);
    }

    // 5. Execute operation
    const result = await userRepository.createOne(newUser);
    if (!result.success && result.error.code === DATABASE_INFRA_ERROR_CODES.POSTGRES_DUPLICATE_KEY) {
        return userAppErr(USER_ERROR_CODES.USER_PRIMARY_EMAIL_ALREADY_EXISTS);
    }
    return result;
};
