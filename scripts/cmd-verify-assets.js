import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";

const rootPath = path.resolve(process.argv[2] ?? ".");
const manifest = JSON.parse(await readFile(path.join(rootPath, "dist/asset-manifest.json"), "utf8"));
if (!Array.isArray(manifest)) throw new Error("Invalid Web asset manifest");

for (const asset of manifest) {
    if (typeof asset?.path !== "string" || !asset.path.startsWith("dist/web/") ||
        asset.path.split("/").includes("..") || !/^[a-f0-9]{64}$/.test(asset.sha256)) {
        throw new Error(`Invalid asset manifest entry: ${JSON.stringify(asset)}`);
    }
    const contents = await readFile(path.join(rootPath, asset.path));
    if (createHash("sha256").update(contents).digest("hex") !== asset.sha256) {
        throw new Error(`Web asset integrity check failed: ${asset.path}`);
    }
}

console.log(`Verified ${manifest.length} Web assets and views.`);
