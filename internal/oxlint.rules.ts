type Severity = "off" | 'warn' | 'error' | 0 | 1 | 2;
type RulesRecord = Record<string, Severity | object | unknown[]>;


const jsdocPluginContexts = [
    "TSDeclareFunction",
    "TSMethodSignature",
    "TSTypeAliasDeclaration",
    "TSDeclareMethod",
    "TSDeclareFunction",
    "TSInterfaceDeclaration",
    "ClassDeclaration",
    "VariableDeclaration"
];

// Rules
const baseRules: RulesRecord = {
    "no-unreachable": "error",
    "no-self-assign": "error",
    "no-constant-condition": "warn",
    "no-dupe-else-if": "error",
    "no-unused-vars": "off",
    "no-shadow": "error",
    "no-setter-return": "error",
    "no-var": "error",
    "getter-return": "error",
    "use-isnan": "warn",
    eqeqeq: "error",
    "prefer-const": "warn",
    "prefer-exponentiation-operator": "warn",
    "require-yield": "error",
    "func-style": ["warn", "declaration", { allowArrowFunctions: true }],
    "prefer-arrow-callback": ["warn", { allowNamedFunctions: true }],
    "no-useless-catch": "warn",
    "no-useless-constructor": "warn",
    "no-useless-escape": "warn",

    "import/no-duplicates": "error",
    "import/no-cycle": "error",
    "import/no-self-import": "error",

    "eslint/no-extend-native": "off",
    "eslint/no-underscore-dangle": "off",

    "stylistic/indent": ["error", 4],
    "stylistic/semi": ["error", "always"],
    "stylistic/member-delimiter-style": [
        "error",
        {
            multiline: {
                delimiter: "semi",
                requireLast: true
            },
            singleline: {
                delimiter: "comma",
                requireLast: false
            }
        }
    ]

    // "custom-rules/single-line-control-flow": "error",
    // "custom-rules/conditional-single": "error",
    // "custom-rules/validated-throws": "error"
};

export const definitionRules: RulesRecord = {
    "eslint/id-match": ["error", "^[A-Z_$]\\$?[a-zA-Z0-9]*$|^[a-z_$][a-zA-Z0-9]*$|^[A-Z0-9_]+$"],

    "typescript/no-unnecessary-type-parameters": "off",
    "typescript/no-explicit-any": "warn",
    "typescript/no-empty-object-type": "off",
    "typescript/no-restricted-types": [
        "error",
        {
            types: {
                Object: "Use `object` or an object literal",
                Function:
                    "Use function literals or the catch-all literal (`(this: any, ...args: any[]) => any`). If in a safe context, use the `Func` type provided by opti"
            }
        }
    ],

    // Jsdoc section (oxlint native jsdoc plugin)
    "jsdoc/require-param": "error",
    "jsdoc/require-param-description": "error",
    "jsdoc/require-returns-description": "error",
    "jsdoc/require-returns": [
        "error",
        {
            forceRequireReturn: false
        }
    ],

    // Esdoc section (eslint jsdoc plugin)
    "jsdoc-js/require-jsdoc": [
        "error",
        {
            skipInterveningOverloadedDeclarations: true,
            contexts: jsdocPluginContexts
        }
    ],
    "jsdoc-js/require-tags": ["error", { tags: ["since", "opti"] }],
    "jsdoc-js/check-param-names": "error",
    "jsdoc-js/require-description": "error",
    "jsdoc-js/require-example": [
        "error",
        {
            contexts: ["TSDeclareFunction", "TSMethodSignature", "TSDeclareMethod"]
        }
    ],
    "jsdoc-js/sort-tags": [
        "error",
        {
            reportIntraTagGroupSpacing: false,
            reportTagGroupSpacing: false,
            tagSequence: [
                { tags: ["opti"] },
                { tags: ["deprecated"] },
                { tags: ["since"] },
                { tags: ["template"] },
                { tags: ["extends"] },
                { tags: ["implements"] },
                { tags: ["param"] },
                { tags: ["returns"] },
                { tags: ["throws"] },
                { tags: ["see"] },
                { tags: ["example"] }
            ]
        }
    ]
};

export const typescriptRules: RulesRecord = {
    ...baseRules,
    ...definitionRules,

    "no-compare-neg-zero": "error",

    "jsdoc-js/require-jsdoc": "off",
    "jsdoc-js/require-tags": "off",
    "jsdoc-js/require-example": "off",

    "typescript/require-array-sort-compare": "off",
    "typescript/consistent-return": "off",
    "typescript/no-unsafe-type-assertion": "off",
    "typescript/no-explicit-any": "error",
    "typescript/no-non-null-assertion": "warn",
    "typescript/no-unnecessary-type-assertion": "warn",
    "typescript/array-type": ["error", { default: "array" }],
    "typescript/no-floating-promises": "error",
    "typescript/explicit-module-boundary-types": "error"
};

export const testRules: RulesRecord = {
    ...typescriptRules,

    "typescript/no-explicit-any": "off",
    "typescript/no-array-delete": "off",

    "vitest/expect-expect": "error",
    "vitest/max-nested-describe": ["error", { max: 2 }],
    "vitest/no-focused-tests": "error",
    "vitest/no-disabled-tests": "error",
    "vitest/valid-expect": "error",
    "vitest/no-conditional-expect": "error",
    "vitest/no-standalone-expect": "error"
};
