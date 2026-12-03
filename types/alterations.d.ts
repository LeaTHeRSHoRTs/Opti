// oxlint-disable jsdoc-js/require-jsdoc typescript/no-explicit-any

interface JSON {
    parse<T = any, R = T>(text: string, reviver?: (this: T, key: string, value: T) => R): R;
}