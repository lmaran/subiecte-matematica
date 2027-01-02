// From Application
import { validationErr } from "#application/shared/application.errors.js";
import { AUTH_ERROR_CODES, AUTH_ERROR_CODE_DETAILS, authAppErr } from "#application/auth/shared/auth.errors.js";
import { createUserUseCase } from "#application/user/create-user/create-user.use-case.js";
import { deleteUserForSignupCompensationUseCase } from "#application/user/delete-user-for-signup-compensation/delete-user-for-signup-compensation.use-case.js";
import { USER_ERROR_CODES, USER_ERROR_CODE_DETAILS } from "#application/user/shared/user.errors.js";
import { CONFIRMATION_TOKEN_TYPES } from "#application/auth/shared/confirmation-token.type.js";
import { User, USER_STATUSES } from "#application/user/shared/user.type.js";
import { validate } from "#application/shared/validation/validator.js";
import { signupSchema } from "#application/auth/signup/signup.schema.js";

// From Infrastructure
import { passwordService } from "#infrastructure/security/password.service.js";
import { identityRepository } from "#infrastructure/database/postgres/repositories/auth/identity.repository.js";
import { tokenService } from "#infrastructure/security/token.service.js";
import { confirmationTokenRepository } from "#infrastructure/database/postgres/repositories/auth/confirmation-token.repository.js";
import { emailService } from "#infrastructure/integrations/email/mailgun/email.service.js";
import config from "#infrastructure/runtime/config.js";
import { DATABASE_INFRA_ERROR_CODES } from "#infrastructure/database/postgres/database.errors.js";

// From Shared
import { ok, Result } from "#shared/result/result.js";

// Types

export type SignupCommand = {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
};

// Use-case

export const signupUseCase = async (command: SignupCommand): Promise<Result<User>> => {
    // 1. Normalize
    const normalizedCommand = {
        ...command,
        firstName: typeof command.firstName === "string" ? command.firstName.trim() : command.firstName,
        lastName: typeof command.lastName === "string" ? command.lastName.trim() : command.lastName,
        email: typeof command.email === "string" ? command.email.trim().toLowerCase() : command.email,
    };

    // 3. Schema validation
    const signupValidationResult = validate(signupSchema, normalizedCommand);
    if (!signupValidationResult.success) return signupValidationResult;

    // 4. Business validation
    const existingIdentityResult = await identityRepository.findOneByProviderUserId("local", normalizedCommand.email);
    if (!existingIdentityResult.success) return existingIdentityResult;
    if (existingIdentityResult.data) {
        return validationErr({ email: AUTH_ERROR_CODE_DETAILS[AUTH_ERROR_CODES.AUTH_IDENTITY_EMAIL_ALREADY_EXISTS].message });
    }

    // 5. Execute operation
    // Save the new user with a pending status
    const userResult = await createUserUseCase({
        firstName: normalizedCommand.firstName,
        lastName: normalizedCommand.lastName,
        primaryEmail: normalizedCommand.email,
        status: USER_STATUSES.PENDING,
    });

    if (!userResult.success) {
        if (userResult.error.code === USER_ERROR_CODES.USER_PRIMARY_EMAIL_ALREADY_EXISTS) {
            return validationErr({ email: USER_ERROR_CODE_DETAILS[USER_ERROR_CODES.USER_PRIMARY_EMAIL_ALREADY_EXISTS].message });
        }
        return userResult;
    }

    const user = userResult.data;

    const passwordHash = await passwordService.hashPassword(command.password);

    const newIdentity = {
        userId: user.id,
        provider: "local",
        providerUserId: normalizedCommand.email,
        email: normalizedCommand.email,
        passwordHash,
        emailVerified: false,
        isActive: false,
    };

    const identityResult = await identityRepository.createOne(newIdentity);
    if (!identityResult.success) {
        const cleanupResult = await cleanupIncompleteSignup(user.id);
        if (!cleanupResult.success) return cleanupResult;
        if (identityResult.error.code === DATABASE_INFRA_ERROR_CODES.POSTGRES_DUPLICATE_KEY) {
            return validationErr({ email: AUTH_ERROR_CODE_DETAILS[AUTH_ERROR_CODES.AUTH_IDENTITY_EMAIL_ALREADY_EXISTS].message });
        }
        return identityResult;
    }

    const identity = identityResult.data;

    // Generate a confirmation token for the new identity
    const token = tokenService.generateToken();
    const tokenHash = tokenService.hashToken(token);

    // Save the hash token in the DB
    const saveTokenResult = await confirmationTokenRepository.createOne({
        userId: user.id,
        identityId: identity.id,
        tokenHash: tokenHash,
        type: CONFIRMATION_TOKEN_TYPES.SIGNUP_CONFIRMATION,
        expiresAt: new Date(Date.now() + config.signupConfirmTokenExpiresInMs),
        usedAt: null,
    });

    if (!saveTokenResult.success) {
        const cleanupResult = await cleanupIncompleteSignup(user.id, identity.id, tokenHash);
        return cleanupResult.success ? saveTokenResult : cleanupResult;
    }

    // Send confirmation email with the raw token
    const sendEmailResult = await emailService.sendConfirmationEmail({
        to: identity.email,
        confirmToken: token,
        userName: `${user.firstName} ${user.lastName}`.trim(),
    });

    if (!sendEmailResult.success) {
        const cleanupResult = await cleanupIncompleteSignup(user.id, identity.id, tokenHash);
        return cleanupResult.success ? sendEmailResult : cleanupResult;
    }

    return ok(user);
};

const cleanupIncompleteSignup = async (userId: string, identityId?: string, tokenHash?: string): Promise<Result<boolean>> => {
    if (tokenHash) {
        const tokenResult = await confirmationTokenRepository.deleteOneByTokenHash(tokenHash);
        if (!tokenResult.success) return tokenResult;
    }
    if (identityId) {
        const identityResult = await identityRepository.deleteByIdForUser(identityId, userId);
        if (!identityResult.success) return identityResult;
        if (identityResult.data === "last_active_identity") {
            return authAppErr(AUTH_ERROR_CODES.AUTH_IDENTITY_LAST_ACTIVE);
        }
    }
    return deleteUserForSignupCompensationUseCase(userId);
};
