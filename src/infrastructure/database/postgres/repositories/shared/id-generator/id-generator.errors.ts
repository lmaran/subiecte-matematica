// From Infrastructure
import { createInfraErrorFactory, type InfraErrorFactory } from "#infrastructure/shared/infra-error.factory.js";

// From Shared
import { ERROR_TYPES, type ErrorType } from "#shared/errors/error-types.js";

export const ID_GENERATOR_INFRA_ERROR_CODES = {
    POSTGRES_ID_GENERATOR_CREATE_ONE_ERROR: "POSTGRES_ID_GENERATOR_CREATE_ONE_ERROR",
    POSTGRES_ID_GENERATOR_FIND_ONE_AND_UPDATE_ERROR: "POSTGRES_ID_GENERATOR_FIND_ONE_AND_UPDATE_ERROR",
} as const;

export type IdGeneratorInfraErrorCode = (typeof ID_GENERATOR_INFRA_ERROR_CODES)[keyof typeof ID_GENERATOR_INFRA_ERROR_CODES];

export const ID_GENERATOR_INFRA_ERROR_CODE_DETAILS: Record<IdGeneratorInfraErrorCode, { message: string; type: ErrorType }> = {
    POSTGRES_ID_GENERATOR_CREATE_ONE_ERROR: { message: "Eroare la crearea contorului de ID", type: ERROR_TYPES.DATABASE_ERROR },
    POSTGRES_ID_GENERATOR_FIND_ONE_AND_UPDATE_ERROR: {
        message: "Eroare la alocarea următorului ID din contor",
        type: ERROR_TYPES.DATABASE_ERROR,
    },
};

export const idGeneratorInfraErr: InfraErrorFactory<IdGeneratorInfraErrorCode> = createInfraErrorFactory(ID_GENERATOR_INFRA_ERROR_CODE_DETAILS);
