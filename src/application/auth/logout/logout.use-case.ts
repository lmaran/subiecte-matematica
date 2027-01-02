// From Application
import { authAppErr, AUTH_ERROR_CODES } from "#application/auth/shared/auth.errors.js";
import { logoutSchema, logoutAllSchema } from "#application/auth/logout/logout.schema.js";
import { validate } from "#application/shared/validation/validator.js";

// From Infrastructure
import { refreshTokenRepository } from "#infrastructure/database/postgres/repositories/auth/session.repository.js";
import { tokenService } from "#infrastructure/security/token.service.js";

// From Shared
import { ok, Result } from "#shared/result/result.js";

// ============================================================
// Types (Presentation <-> Application)
// ============================================================

// Types

export type LogoutCommand = {
    refreshToken: string;
};

// Use-case

// ============================================================
// Implementations
// ============================================================

// Șterge doar sesiunea curentă
export const logoutUseCase = async (command: LogoutCommand): Promise<Result<null>> => {
    // 3. Schema validation
    const validation = validate(logoutSchema, command);
    if (!validation.success) return validation;

    // 5. Execute operation
    const tokenHash = tokenService.hashToken(command.refreshToken);

    const existingResult = await refreshTokenRepository.findOneByTokenHash(tokenHash);
    if (!existingResult.success) return existingResult;

    // Idempotent: dacă nu există, nu e eroare
    if (!existingResult.data) {
        return ok(null);
    }

    await refreshTokenRepository.deleteOneByTokenHash(tokenHash);

    return ok(null);
};

// Șterge toate sesiunile, de pe toate device-urile
export const logoutAllUseCase = async (command: LogoutCommand): Promise<Result<null>> => {
    // 3. Schema validation
    const validation = validate(logoutAllSchema, command);
    if (!validation.success) return validation;

    // 4. Business validation
    const tokenHash = tokenService.hashToken(command.refreshToken);

    const existingResult = await refreshTokenRepository.findOneByTokenHash(tokenHash);
    if (!existingResult.success) return existingResult;

    if (!existingResult.data) {
        return authAppErr(AUTH_ERROR_CODES.REFRESH_TOKEN_INVALID);
    }

    // 5. Execute operation
    await refreshTokenRepository.deleteAllByUserId(existingResult.data.userId);

    return ok(null);
};
