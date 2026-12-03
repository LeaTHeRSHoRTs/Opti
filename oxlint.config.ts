import { defineConfig } from 'oxlint';
import { typescriptRules, definitionRules, testRules } from './internal/oxlint.rules.ts';

export default defineConfig({
    plugins: [
        'eslint',
        'typescript',
        'vitest',
        'promise',
        'node'
    ],
    jsPlugins: [
        {
            name: "jsdoc-js",
            specifier: "eslint-plugin-jsdoc"
        },
        {
            name: "stylistic",
            specifier: "@stylistic/eslint-plugin"
        }
    ],
    settings: { jsdoc: { mode: "typescript" } },
    options: { typeAware: true },
    categories: {
        correctness: 'error',
        suspicious: 'warn',
        perf: 'warn'
    },
    ignorePatterns: ["**/_.*"],
    overrides: [
        {
            files: ["**/*.ts", "**/*.tsx", "!**/*.d.ts"],
            rules: typescriptRules
        },
        {
            // Must go after ts files so they have a higher priority
            files: ["**/*.d.ts", "!**/*.ts"],
            rules: {
                ...definitionRules,
                // var is used in this scope to expose globals
                'no-var': 'off',
                'no-undef': 'off',
            }
        },
        {
            files: ["**/*.test.ts", "**/*.test.js"],
            rules: testRules
        }
    ],
});