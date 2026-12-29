import { rm } from "node:fs/promises";

await rm("dist", { recursive: true, force: true });
await rm(".tsbuildinfo", { force: true });

console.log("Curățarea a fost finalizată cu succes.");
