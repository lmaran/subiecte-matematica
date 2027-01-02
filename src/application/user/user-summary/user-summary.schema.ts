// From Application
import { getUserByIdSchema } from "#application/user/get-user-by-id/get-user-by-id.schema.js";

export const userSummarySchema = { ...getUserByIdSchema } as const;
