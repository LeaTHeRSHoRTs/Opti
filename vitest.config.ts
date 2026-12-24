import type { TestProjectConfiguration } from "vitest/config";

import path from "path";

import { playwright } from "@vitest/browser-playwright";
import { defineConfig, mergeConfig } from "vitest/config";

import viteConfig from "./vite.config.ts";

const srcAlias = { opti: path.resolve(import.meta.dirname, "src", "index.ts") };
const distAlias = { opti: path.resolve(import.meta.dirname, "dist", "opti.js") };

interface ProjectOptions {
    name: string;
    include: string[];
    exclude?: string[];
    target?: "src" | "dist";
    browser?: boolean;
}

function makeProject({ name, include, exclude, target = "src", browser = false }: ProjectOptions): TestProjectConfiguration {
    return {
        resolve: { alias: target === "dist" ? distAlias : srcAlias },
        test: {
            name,
            include,
            ...(exclude ? { exclude } : {}),
            ...(browser ? {} : { environment: "node" }),
            browser: browser
                ? {
                      enabled: true,
                      provider: playwright(),
                      instances: [{ browser: "chromium" }],
                      headless: true,
                      screenshotFailures: false
                  }
                : { enabled: false },
            setupFiles: browser ? ["./internal/vitest.setup.ts"] : []
        }
    };
}

export default mergeConfig(
    viteConfig,
    defineConfig({
        test: {
            globalSetup: "./internal/vitest.compile.mts",
            root: import.meta.dirname,
            coverage: {
                provider: "v8",
                reporter: ["text", "lcov", "html"],
                include: ["src/**/*.ts", "dist/*.js"],
                exclude: ["src/helpers.ts"],
                reportsDirectory: "./coverage"
            },
            globals: true,
            isolate: true,
            projects: [
                makeProject({
                    name: "browser",
                    browser: true,
                    include: ["tests/**/*.test.ts"],
                    exclude: ["tests/**/*.node.test.ts", "tests/**/*.types.test.ts"]
                }),
                makeProject({
                    name: "node",
                    include: ["tests/**/*.node.test.ts"]
                }),
                makeProject({
                    name: "types",
                    include: ["tests/**/*.types.test.ts"],
                    browser: true
                }),
                makeProject({
                    name: "compiled",
                    target: "dist",
                    include: ["tests/**/*.test.ts"],
                    exclude: ["tests/**/*.node.test.ts", "tests/**/*.types.test.ts"],
                    browser: true
                })
            ]
        },
        server: { fs: { allow: ["../"] } }
    })
);
