// From Shared
import type { AppError } from "#shared/result/result.js";

export type FormValue = string | number | boolean | null | FormValue[] | { [key: string]: FormValue };
export type FormValues = Record<string, FormValue>;
export type TemporaryFormState<T = FormValues> = { values: T; error: Omit<AppError, "devDetails"> };
