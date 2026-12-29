import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cp, glob, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const rootPath = fileURLToPath(new URL("../../", import.meta.url));

test("build manifest contains every source view and asset with identical contents", async () => {
    const manifest = JSON.parse(await readFile(path.join(rootPath, "dist/asset-manifest.json"), "utf8"));
    const recorded = new Map(manifest.map((asset) => [asset.path, asset.sha256]));
    let count = 0;
    for await (const file of glob("src/web/{views,public}/**/*", { cwd: rootPath, withFileTypes: true })) {
        if (file.isDirectory()) continue;
        const sourcePath = path.join(file.parentPath, file.name);
        const relativePath = path.relative(rootPath, sourcePath).split(path.sep).join("/");
        const destination = relativePath.replace(/^src\//, "dist/");
        const source = await readFile(sourcePath);
        assert.deepEqual(await readFile(path.join(rootPath, destination)), source, destination);
        assert.equal(recorded.get(destination), createHash("sha256").update(source).digest("hex"), destination);
        count += 1;
    }
    assert.equal(count, manifest.length);
});

test("asset copying and release verification detect missing and modified files", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "subiecte-matematica-assets-"));
    try {
        await mkdir(path.join(directory, "scripts"));
        await mkdir(path.join(directory, "src/web/public/css"), { recursive: true });
        await mkdir(path.join(directory, "dist"));
        await cp(path.join(rootPath, "scripts/cmd-copy-assets.js"), path.join(directory, "scripts/cmd-copy-assets.js"));
        await cp(path.join(rootPath, "scripts/cmd-verify-assets.js"), path.join(directory, "scripts/cmd-verify-assets.js"));
        await writeFile(path.join(directory, "package.json"), '{"type":"module"}');
        await writeFile(path.join(directory, "src/web/public/css/example.css"), "body {}");
        const run = (script) => spawnSync(process.execPath, [`scripts/${script}`], { cwd: directory, encoding: "utf8" });
        const copied = run("cmd-copy-assets.js");
        assert.equal(copied.status, 0, copied.stderr);
        assert.equal(run("cmd-verify-assets.js").status, 0);
        const asset = path.join(directory, "dist/web/public/css/example.css");
        await writeFile(asset, "modified");
        const modified = run("cmd-verify-assets.js");
        assert.notEqual(modified.status, 0);
        assert.match(modified.stderr, /integrity check failed/);
        await rm(asset);
        assert.notEqual(run("cmd-verify-assets.js").status, 0);
    } finally {
        await rm(directory, { recursive: true, force: true });
    }
});
