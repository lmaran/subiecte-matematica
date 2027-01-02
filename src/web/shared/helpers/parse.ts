// export const parse = {
//     str: (value: unknown): string => String(value ?? ""),

//     trim: (value: unknown): string => String(value ?? "").trim(),

//     trimLower: (value: unknown): string =>
//         String(value ?? "")
//             .trim()
//             .toLowerCase(),

//     number: (value) => (isNaN(Number(value)) ? value : Number(value)),
// };

export const toStr = (value: unknown) => String(value ?? "");

/*
        "32" → 32 (cast to number)
        "32a" → "32a" (rămâne string și va fi prins la validare)

        Vreau ca valoarea "32a" să rămână string și să fie prinsă la validare
        - soluția 1: la funcția number nu folosesc tipuri (cazul ales de mine);
        - soluția 2: spun că funcția "number" returnează un number | unknown și declar tipul age ca number | unknown.
    */
export const toNumber = (value) => (isNaN(Number(value)) ? value : Number(value));
