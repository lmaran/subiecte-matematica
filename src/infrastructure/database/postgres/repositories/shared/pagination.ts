export const validatePagination = (options: { limit?: number; skip?: number }): void => {
    if ((options.limit !== undefined && (!Number.isSafeInteger(options.limit) || options.limit < 0))
        || (options.skip !== undefined && (!Number.isSafeInteger(options.skip) || options.skip < 0))) {
        throw new RangeError("Invalid pagination.");
    }
};
