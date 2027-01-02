// From Application
import { authAppErr, AUTH_ERROR_CODES } from "#application/auth/shared/auth.errors.js";
import type { AuthUser } from "#application/auth/shared/auth-user.type.js";
import type { NewSession } from "#application/auth/shared/session.type.js";
import { getUserByIdUseCase } from "#application/user/get-user-by-id/get-user-by-id.use-case.js";
import { renewAccessTokenSchema } from "#application/auth/renew-access-token/renew-access-token.schema.js";
import { validate } from "#application/shared/validation/validator.js";

// From Infrastructure
import config from "#infrastructure/runtime/config.js";
import { refreshTokenRepository } from "#infrastructure/database/postgres/repositories/auth/session.repository.js";
import { identityRepository } from "#infrastructure/database/postgres/repositories/auth/identity.repository.js";
import { tokenService } from "#infrastructure/security/token.service.js";

// From Shared
import { ok, Result } from "#shared/result/result.js";

// ============================================================
// Types (Presentation <-> Application)
// ============================================================

// Types

export type RenewAccessTokenCommand = {
    refreshToken: string;
};

export type RenewAccessTokenOutput = {
    newAccessToken: string;
    newRefreshToken: string;
    // user, // detaliile importante pentru UI (ex: nume, email, roluri) pot fi extrase din access token, deci nu e nevoie să le returnăm separat
};

// Use-case

// ============================================================
// Implementations
// ============================================================

/*
- accessToken → conține tot contextul
- refreshToken → doar userId
- renewAccessTokenUseCase → reconstruiește ambele token-uri pe baza refresh token-ului (rotire)
*/

export const renewAccessTokenUseCase = async (input: RenewAccessTokenCommand): Promise<Result<RenewAccessTokenOutput>> => {
    // 3. Schema validation
    const validation = validate(renewAccessTokenSchema, input);
    if (!validation.success) return validation;

    // 4. Business validation
    var tokenHash = tokenService.hashToken(input.refreshToken);

    const existingRefreshTokenResult = await refreshTokenRepository.findOneByTokenHash(tokenHash);

    if (!existingRefreshTokenResult.success) return existingRefreshTokenResult;

    const existingRefreshToken = existingRefreshTokenResult.data;
    if (!existingRefreshToken) return authAppErr(AUTH_ERROR_CODES.REFRESH_TOKEN_NOT_FOUND);

    if (existingRefreshToken.expiresAt < new Date()) {
        await refreshTokenRepository.deleteOneByTokenHash(tokenHash); // eliminăm tokenul expirat
        return authAppErr(AUTH_ERROR_CODES.REFRESH_TOKEN_EXPIRED);
    }

    // Extrage detalii despre user pentru a le include în noul access token (dacă e valid)
    const userResult = await getUserByIdUseCase(existingRefreshToken.userId);

    if (!userResult.success) return userResult;

    const user = userResult.data;
    if (!user) {
        return authAppErr(AUTH_ERROR_CODES.AUTH_USER_NOT_FOUND);
    }
    if (user.status !== "active") return authAppErr(AUTH_ERROR_CODES.USER_INACTIVE);

    if (existingRefreshToken.identityId) {
        const identityResult = await identityRepository.findOneById(existingRefreshToken.identityId);
        if (!identityResult.success) return identityResult;
        const identity = identityResult.data;
        if (!identity || identity.userId !== user.id || !identity.isActive || !identity.emailVerified) {
            return authAppErr(AUTH_ERROR_CODES.USER_INACTIVE);
        }
    }

    // 5. Execute operation
    const authUser: AuthUser = {
        id: user.id,
        ...(existingRefreshToken.identityId && { identityId: existingRefreshToken.identityId }),
        firstName: user.firstName,
        lastName: user.lastName,
        // roles: memberships.map((m) => m.role),
        // organizationId: memberships[0]?.organizationId,
    };

    // În development evităm rotirea refresh token-ului la fiecare request.
    // Salvarile frecvente + reload-urile automate pot genera request-uri concurente
    // care consumă același token și provoacă logout accidental.
    if (config.isDevEnvironment) {
        const newAccessToken = tokenService.generateAccessToken(authUser);

        return ok({
            newAccessToken,
            newRefreshToken: input.refreshToken,
        });
    }

    // ROTATE (șterge refresh token-ul vechi și creează unul nou)
    await refreshTokenRepository.deleteOneByTokenHash(tokenHash);

    const newRefreshToken = tokenService.generateToken();

    const newRefreshEntity: NewSession = {
        refreshTokenHash: tokenService.hashToken(newRefreshToken),
        userId: user.id,
        ...(existingRefreshToken.identityId && { identityId: existingRefreshToken.identityId }),
        deviceId: existingRefreshToken.deviceId,
        userAgent: existingRefreshToken.userAgent || "unknown",
        ipAddress: existingRefreshToken.ipAddress || "unknown",
        expiresAt: new Date(Date.now() + config.refreshTokenExpiresInMs),
    };

    await refreshTokenRepository.createOne(newRefreshEntity);

    const newAccessToken = tokenService.generateAccessToken(authUser);

    return ok({
        newAccessToken,
        newRefreshToken,
    });
};
