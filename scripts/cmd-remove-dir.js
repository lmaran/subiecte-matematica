#!/usr/bin/env node

/*
Example: 
    package.json: "scripts.clean": "node ./scripts/cmd-remove-dir.js dist"
    bash: npm run clean
*/
// From Libraries
import { rm } from "fs/promises";
import process from "node:process";

if (process.argv.length < 3) {
    // console.log("You are missing the folder path!");
    process.exit(1);
}

const folderPath = process.argv[2];

await rm(folderPath, { recursive: true, force: true });

console.log(`Folderul ${folderPath} a fost șters.`);
