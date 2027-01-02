const isEmptyFieldValue = (value: unknown): boolean => {
    if (value === undefined || value === null) {
        return true;
    }

    if (typeof value === "string") {
        return value.trim() === "";
    }

    return false;
};

const getFocusField = <T extends string, V = unknown>(
    schema: Record<T, unknown>,
    errorMap?: Partial<Record<T, string>>,
    values?: Partial<Record<T, V>>,
): T => {
    const orderedKeys = Object.keys(schema) as T[];

    if (orderedKeys.length === 0) {
        throw new Error("schema cannot be empty");
    }

    if (errorMap) {
        const errorKeys = new Set(Object.keys(errorMap) as T[]);

        const match = orderedKeys.find((key) => errorKeys.has(key));

        if (match) {
            return match;
        }
    }

    // Dacă nu există câmpuri cu eroare, căutăm primul câmp care are valoare goală în values
    // De exemplu, la login-ul de după confirm-signup, email-ul este pre-populat și vrem ca focusul să se mute pe parolă
    if (values) {
        const firstEmptyField = orderedKeys.find((key) => isEmptyFieldValue(values[key]));

        if (firstEmptyField) {
            return firstEmptyField;
        }
    }

    // Fallback: dacă nu există câmpuri cu eroare, returnăm primul câmp din ordine
    const first = orderedKeys[0];

    if (first === undefined) {
        // Practic unreachable datorită check-ului de mai sus, dar TypeScript are nevoie de asta
        // Alternativa ar fi să folosim orderedKeys: readonly [T, ...T[]] pentru a garanta că există cel puțin un element
        throw new Error("Stare invalidă: orderedKeys este gol");
    }

    return first;
};
export const viewModelHelper = { getFocusField };
