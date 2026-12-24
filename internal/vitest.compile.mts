/// <reference types="node" />
import { execSync } from "node:child_process";

// oxlint-disable-next-line jsdoc-js/require-jsdoc
export default function setup(): void {
    execSync("npm run build", { stdio: "inherit" });
}
