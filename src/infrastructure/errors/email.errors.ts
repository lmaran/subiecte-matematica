// From Infrastructure
import { createInfraErrorFactory, type InfraErrorFactory } from "#infrastructure/errors/shared/infra-error.factory.js";

// From Shared
import { ERROR_TYPES, type ErrorType } from "#shared/errors/error-types.js";

export const EMAIL_INFRA_ERROR_CODES = {
    EMAIL_SEND_FAILED: "EMAIL_SEND_FAILED",
    MAILGUN_API_ERROR: "MAILGUN_API_ERROR",
    MAILGUN_CLIENT_NOT_INITIALIZED: "MAILGUN_CLIENT_NOT_INITIALIZED",
} as const;

export type EmailInfraErrorCode = (typeof EMAIL_INFRA_ERROR_CODES)[keyof typeof EMAIL_INFRA_ERROR_CODES];

export const EMAIL_INFRA_ERROR_CODE_DETAILS: Record<EmailInfraErrorCode, { message: string; type: ErrorType }> = {
    EMAIL_SEND_FAILED: { message: "Nu s-a putut trimite email-ul", type: ERROR_TYPES.EXTERNAL_API_ERROR },
    MAILGUN_API_ERROR: { message: "Serviciul de email a răspuns cu un status de eroare.", type: ERROR_TYPES.EXTERNAL_API_ERROR },
    MAILGUN_CLIENT_NOT_INITIALIZED: { message: "Clientul serviciului de email nu este inițializat.", type: ERROR_TYPES.EXTERNAL_API_ERROR },
};

export const emailInfraErr: InfraErrorFactory<EmailInfraErrorCode> = createInfraErrorFactory(EMAIL_INFRA_ERROR_CODE_DETAILS);
