import { cp, mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootPath = fileURLToPath(new URL("../", import.meta.url));
const manifest = [];

async function recordFiles(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
        const filePath = path.join(directory, entry.name);
        if (entry.isDirectory()) {
            await recordFiles(filePath);
        } else if (entry.isFile()) {
            manifest.push({
                path: path.relative(rootPath, filePath).split(path.sep).join("/"),
                sha256: createHash("sha256").update(await readFile(filePath)).digest("hex"),
            });
        } else {
            throw new Error(`Unsupported asset entry: ${filePath}`);
        }
    }
}

for (const assetDirectory of ["views", "public"]) {
    const sourcePath = path.join(rootPath, "src", "web", assetDirectory);
    const destinationPath = path.join(rootPath, "dist", "web", assetDirectory);
    try {
        await stat(sourcePath);
    } catch (error) {
        if (error.code === "ENOENT") continue;
        throw error;
    }
    await mkdir(path.dirname(destinationPath), { recursive: true });
    await cp(sourcePath, destinationPath, { recursive: true });
    await recordFiles(destinationPath);
}

manifest.sort((left, right) => left.path.localeCompare(right.path));
await writeFile(path.join(rootPath, "dist/asset-manifest.json"), `${JSON.stringify(manifest, null, 4)}\n`);
console.log(`Copied and recorded ${manifest.length} Web assets and views.`);
