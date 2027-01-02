export const answerOptionLabel = (index: number): string => {
    let value = index;
    let label = "";

    do {
        label = String.fromCharCode(97 + (value % 26)) + label;
        value = Math.floor(value / 26) - 1;
    } while (value >= 0);

    return `${label})`;
};
