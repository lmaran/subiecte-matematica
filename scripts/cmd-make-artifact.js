// Pentru producție, înainte de "make-artifact" rulează "npm prune --omit=dev". Se elimină astfel dependency-urile de development din node_modules

// From Libraries
import { execFileSync } from "node:child_process";

const now = new Date();
const pad = (value) => String(value).padStart(2, "0");

// YYMMDD-HHMMSS
const timestamp =
    `${String(now.getFullYear()).slice(-2)}${pad(now.getMonth() + 1)}${pad(now.getDate())}` +
    `-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

const releaseName = `release-${timestamp}.zip`; // ex: release-240623-153045.zip

execFileSync(process.execPath, ["scripts/cmd-verify-assets.js"], { stdio: "inherit" });
execFileSync("zip", ["-r", "-q", releaseName, "dist", "node_modules", "package.json", "package-lock.json", "scripts/cmd-verify-assets.js"], { stdio: "inherit" });

console.log(`Fișierul ${releaseName} a fost creat.`);
