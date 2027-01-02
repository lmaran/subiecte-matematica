// From Libraries
import hljs from "highlight.js/lib/core";
import json from "highlight.js/lib/languages/json";

hljs.registerLanguage("json", json);

// Formats a value as indented JSON and highlights it (HTML) for display via highlight.js.
const getPrettyJson = (value: unknown): string => {
    const jsonText = JSON.stringify(value, null, 4);
    return hljs.highlight(jsonText, { language: "json" }).value;
};
export const prettyJsonHelper = { getPrettyJson };
