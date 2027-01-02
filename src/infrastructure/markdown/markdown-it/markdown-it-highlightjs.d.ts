declare module "markdown-it-highlightjs" {
    // From Libraries
    import type { MarkdownIt } from "markdown-it";

    const markdownItHighlight: (md: MarkdownIt) => void;
    export default markdownItHighlight;
}
