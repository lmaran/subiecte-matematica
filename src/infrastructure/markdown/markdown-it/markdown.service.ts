// From Libraries
import katex from "katex"; // const katex = require("katex");
import MarkdownItCollapsible from "markdown-it-collapsible"; // const markdownItCollapsible = require("markdown-it-collapsible");
import texmath from "markdown-it-texmath"; // const markdownItTexMath = require("markdown-it-texmath");
import markdownItDiv from "markdown-it-div"; // const markdownItDiv = require("markdown-it-div");
import markdownItHighlight from "markdown-it-highlightjs"; // const markdownItHighlightJS = require("markdown-it-highlightjs");
import markdownItMermaid from "markdown-it-mermaid-plugin"; // const mermaid = require("markdown-it-mermaid-plugin");
import imsize from "markdown-it-imsize"; // const imgSize = require("markdown-it-imsize");
import MarkdownIt, { type MarkdownIt as MarkdownItInstance } from "markdown-it"; // const md = require("markdown-it")();

export const createMarkdownInstance = (): MarkdownItInstance => {
    const md = new MarkdownIt();

    md.use(markdownItMermaid);
    md.use(imsize);
    md.use(MarkdownItCollapsible);

    // If you use markdown-it-attrs, make sure to include it after markdown-it-highlightjs if you want inline code highlighting to work:
    // https://github.com/valeriangalliat/markdown-it-highlightjs
    md.use(markdownItHighlight);
    md.use(markdownItDiv);

    // added "minRuleThickness" option because dividing lines for \frac and \dfrac sometimes disappear (Chrome, zoom 100%)
    // default value is 0.04 (as defined in Latex specs) and seems that Chrome rounds down  sub-pixel lines
    // https://github.com/KaTeX/KaTeX/issues/1775#issuecomment-449762459
    // https://github.com/KaTeX/KaTeX/pull/1964
    // https://github.com/KaTeX/KaTeX/issues/824

    // fleqn:true - for left align in "displayMode" (with a 2em left margin).
    // by default, in "displayMode" the text is centered
    // in Latex, there is a package (fleqn) for left align:
    // https://tex.stackexchange.com/questions/28650/how-can-i-use-an-align-environment-flush-left
    md.use(texmath, {
        engine: katex,
        delimiters: "dollars",
        katexOptions: {
            macros: { "\\RR": "\\mathbb{R}", "\\Q": "\\mathbb{Q}" },
            minRuleThickness: 0.05,
            fleqn: true,
            throwOnError: false,
        },
    });

    md.renderer.rules.table_open = () => '<table class="table table-bordered table-sm">';

    return md;
};

const md = createMarkdownInstance();

export type MarkdownResourceUrls = {
    imageUrls: string[];
    linkUrls: string[];
};

export const markdownExtractResourceUrls = (markdown: string): MarkdownResourceUrls => {
    const tokens = [...md.parse(markdown ?? "", {})].reverse();
    const imageUrls: string[] = [];
    const linkUrls: string[] = [];

    while (tokens.length > 0) {
        const token = tokens.pop();
        if (!token) continue;

        if (token.type === "image") {
            const src = token.attrGet("src");
            if (src) imageUrls.push(String(src));
        }

        if (token.type === "link_open") {
            const href = token.attrGet("href");
            if (href) linkUrls.push(String(href));
        }

        if (token.children) tokens.push(...[...token.children].reverse());
    }

    return { imageUrls, linkUrls };
};

type PlainTextToken = {
    type: string;
    content: string;
    block?: boolean;
    children?: PlainTextToken[] | null;
};

export const markdownToPlainText = (markdown: string): string => {
    const readTokens = (tokens: PlainTextToken[]): string => tokens.map((token) => {
        if (token.children) return readTokens(token.children);
        if (["text", "code_inline", "code_block", "fence", "math_inline", "math_block"].includes(token.type)) return token.content;
        return token.block || token.type === "softbreak" || token.type === "hardbreak" ? " " : "";
    }).join("");
    return readTokens(md.parse(markdown, {})).replace(/\s+/gu, " ").trim();
};

export const markdownRender = (markdown: string): string => {
    if (!markdown) return "";

    return md.render(markdown);
};
