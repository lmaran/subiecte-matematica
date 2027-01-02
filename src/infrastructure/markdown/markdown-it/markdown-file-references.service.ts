// From Infrastructure
import { markdownExtractResourceUrls } from "#infrastructure/markdown/markdown-it/markdown.service.js";
import { parseDocupediaBlobUrl } from "#infrastructure/integrations/file-storage/azure-blob/docupedia-file-storage.service.js";

export type MarkdownFileUrls = {
    imageUrls: string[];
    linkUrls: string[];
    allUrls: string[];
};

export type ExtractDocupediaFileIdsResult = {
    fileIds: string[];
    invalidDocupediaUrls: string[];
    externalUrls: string[];
};

export const extractMarkdownFileUrls = (markdown: string): MarkdownFileUrls => {
    const { imageUrls, linkUrls } = markdownExtractResourceUrls(markdown);

    return {
        imageUrls,
        linkUrls,
        allUrls: [...imageUrls, ...linkUrls],
    };
};

export const extractDocupediaFileIdsFromMarkdown = (
    markdown: string,
    input: {
        accountName: string;
        containerName: string;
    },
): ExtractDocupediaFileIdsResult => {
    const { allUrls } = extractMarkdownFileUrls(markdown);

    const docupediaFileIds = new Set<string>();
    const invalidDocupediaUrls: string[] = [];
    const externalUrls: string[] = [];

    const expectedHost = `${input.accountName}.blob.core.windows.net`.toLowerCase();

    for (const url of allUrls) {
        let parsedUrl: URL | null = null;

        try {
            parsedUrl = new URL(url);
        } catch {
            continue;
        }

        const isDocupediaHost = parsedUrl.hostname.toLowerCase() === expectedHost;
        if (!isDocupediaHost) {
            externalUrls.push(url);
            continue;
        }

        const parsedStorage = parseDocupediaBlobUrl(url, input.accountName, input.containerName);
        if (!parsedStorage) {
            invalidDocupediaUrls.push(url);
            continue;
        }

        docupediaFileIds.add(parsedStorage.fileId);
    }

    return {
        fileIds: Array.from(docupediaFileIds),
        invalidDocupediaUrls,
        externalUrls,
    };
};

export const markdownFileReferencesService = {
    extractMarkdownFileUrls,
    extractDocupediaFileIdsFromMarkdown,
};
