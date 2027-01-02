// From Application
import { AUTH_ERROR_CODES, authAppErr } from "#application/auth/shared/auth.errors.js";
import { confirmEmailSchema } from "#application/auth/confirm-email/confirm-email.schema.js";
import { CONFIRMATION_TOKEN_TYPES } from "#application/auth/shared/confirmation-token.type.js";
import { validate } from "#application/shared/validation/validator.js";

// From Infrastructure
import { identityRepository } from "#infrastructure/database/postgres/repositories/auth/identity.repository.js";
import { tokenService } from "#infrastructure/security/token.service.js";
import { confirmationTokenRepository } from "#infrastructure/database/postgres/repositories/auth/confirmation-token.repository.js";

// From Shared
import { ok, Result } from "#shared/result/result.js";

// Types

export type ConfirmEmailCommand = {
    token: string;
};

// Use-case

export const confirmEmailUseCase = async (command: ConfirmEmailCommand): Promise<Result<string>> => {
    // 3. Schema validation
    const validation = validate(confirmEmailSchema, command);
    if (!validation.success) return validation;

    // 4. Business validation
    const tokenHash = tokenService.hashToken(command.token);

    const confirmationTokenResult = await confirmationTokenRepository.findOneByTokenHash(tokenHash);
    if (!confirmationTokenResult.success) return confirmationTokenResult;

    const confirmationToken = confirmationTokenResult.data;
    if (!confirmationToken || confirmationToken.type !== CONFIRMATION_TOKEN_TYPES.SIGNUP_CONFIRMATION) {
        return authAppErr(AUTH_ERROR_CODES.AUTH_SIGNUP_CONFIRMATION_TOKEN_NOT_FOUND);
    }
    if (confirmationToken.usedAt) return authAppErr(AUTH_ERROR_CODES.AUTH_SIGNUP_USER_ALREADY_ACTIVATED);
    if (confirmationToken.expiresAt < new Date()) return authAppErr(AUTH_ERROR_CODES.AUTH_SIGNUP_CONFIRMATION_TOKEN_EXPIRED);

    const identityResult = await identityRepository.findOneById(confirmationToken.identityId);
    if (!identityResult.success) return identityResult;
    if (!identityResult.data || identityResult.data.userId !== confirmationToken.userId) {
        return authAppErr(AUTH_ERROR_CODES.AUTH_SIGNUP_USER_NOT_FOUND);
    }
    const identity = identityResult.data;

    // 5. Execute operation
    const activationResult = await confirmationTokenRepository.activateSignup(confirmationToken.id, identity.id, confirmationToken.userId);
    if (!activationResult.success) return activationResult;
    if (!activationResult.data) return authAppErr(AUTH_ERROR_CODES.AUTH_SIGNUP_CODE_INVALID);

    return ok(identity.email);
};
