import { defineConfig } from "oxfmt";

export default defineConfig({
    arrowParens: 'avoid',
    printWidth: 160,
    tabWidth: 4,
    useTabs: false,
    semi: true,
    singleQuote: false,
    sortImports: {
        internalPattern: ["./", "../"],
        groups: [
            "type-external",
            "type-internal",
            "builtin", 
            "external",
            ["internal", "subpath"], 
            ["parent", "sibling", "index"], 
            "style", 
            "unknown"
        ]
    },
    trailingComma: "none"
});
