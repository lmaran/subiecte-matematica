export const ID_GENERATOR_ENTITY_IDS = {
    EXERCISE: "exercise",
} as const;

export type IdGeneratorEntityId = (typeof ID_GENERATOR_ENTITY_IDS)[keyof typeof ID_GENERATOR_ENTITY_IDS];

export type InitializeCounterInput = {
    organizationId: string;
    entityId: IdGeneratorEntityId;
    startFrom: number;
};

export type GetNextIdInput = {
    organizationId: string;
    entityId: IdGeneratorEntityId;
};
