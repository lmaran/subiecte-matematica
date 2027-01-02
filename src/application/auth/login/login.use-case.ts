// From Application
import { authAppErr, AUTH_ERROR_CODES } from "#application/auth/shared/auth.errors.js";
import type { AuthUser } from "#application/auth/shared/auth-user.type.js";
import { getUserByIdUseCase } from "#application/user/get-user-by-id/get-user-by-id.use-case.js";
import { loginSchema } from "#application/auth/login/login.schema.js";
import { validate } from "#application/shared/validation/validator.js";

// From Infrastructure
import { passwordService } from "#infrastructure/security/password.service.js";
import { identityRepository } from "#infrastructure/database/postgres/repositories/auth/identity.repository.js";
import { tokenService } from "#infrastructure/security/token.service.js";
import { refreshTokenRepository } from "#infrastructure/database/postgres/repositories/auth/session.repository.js";

// From Shared
import { ok, Result } from "#shared/result/result.js";

// Types

export type LoginCommand = {
    email: string;
    password: string;

    deviceId: string;
    userAgent: string;
    ipAddress: string;
};

export type LoginOutput = {
    accessToken: string;
    refreshToken: string;
    user: AuthUser;
};

// Use-case

export const loginUseCase = async (command: LoginCommand): Promise<Result<LoginOutput>> => {
    // 1. Normalize
    const normalizedCommand = {
        ...command,
        email: typeof command.email === "string" ? command.email.trim().toLowerCase() : command.email,
    };

    // 3. Schema validation
    const validation = validate(loginSchema, normalizedCommand);
    if (!validation.success) return validation;

    // 4. Business validation
    const { email, password, deviceId, userAgent, ipAddress } = normalizedCommand;
    // 2. Caută cont
    const existingIdentityResult = await identityRepository.findOneWithPasswordByProviderUserId("local", email);

    if (!existingIdentityResult.success) return existingIdentityResult;

    const identity = existingIdentityResult.data;

    if (!identity?.passwordHash) return authAppErr(AUTH_ERROR_CODES.INVALID_CREDENTIALS);

    // 3. Verifică parola
    const passwordMatch = await passwordService.comparePassword(password, identity.passwordHash);

    if (!passwordMatch) return authAppErr(AUTH_ERROR_CODES.INVALID_CREDENTIALS);

    if (!identity.emailVerified) return authAppErr(AUTH_ERROR_CODES.EMAIL_NOT_CONFIRMED);
    if (!identity.isActive) return authAppErr(AUTH_ERROR_CODES.USER_INACTIVE);

    const userResult = await getUserByIdUseCase(identity.userId);
    if (!userResult.success) return userResult;

    const user = userResult.data;
    if (!user) return authAppErr(AUTH_ERROR_CODES.AUTH_USER_NOT_FOUND);
    if (user.status !== "active") return authAppErr(AUTH_ERROR_CODES.USER_INACTIVE);

    // 5. Ia context (roles, organization)
    // const memberships = await organizationMemberRepository.findByUserId(user.id);

    // 5. Execute operation
    // 6. Generează token-uri
    const authUser: AuthUser = {
        id: user.id,
        identityId: identity.id,
        firstName: user.firstName,
        lastName: user.lastName,
    };
    const accessToken = tokenService.generateAccessToken(authUser);

    const refreshToken = tokenService.generateToken();

    const tokenHash = tokenService.hashToken(refreshToken);

    // 7. 💾 Persist refresh token
    await refreshTokenRepository.createOne({
        refreshTokenHash: tokenHash,
        userId: user.id,
        identityId: identity.id,

        deviceId,
        userAgent,
        ipAddress,

        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7), // 7 zile
    });

    // (opțional) ștergi token-uri vechi (limitare device-uri)
    // await refreshTokenRepository.deleteByUserId(user.id);

    return ok({
        accessToken,
        refreshToken,
        user: authUser,
    });
};
