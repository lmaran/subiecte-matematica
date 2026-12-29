#!/usr/bin/env node

/*
Example: 
    package.json: "scripts.copy-files": "node ./scripts/cmd-copy-dir.js src dist"
    bash: npm run copy-files
*/
// From Libraries
import { cp } from "node:fs/promises";
import process from "node:process";

if (process.argv.length < 4) {
    // console.log("You are missing the source or destination folder!");
    process.exit(1);
}

const source = process.argv[2];
const destination = process.argv[3];

await cp(source, destination, { recursive: true });
