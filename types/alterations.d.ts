// oxlint-disable jsdoc-js/require-jsdoc

interface JSON {
    parse<T = _, R = T>(text: string, reviver?: (this: T, key: string, value: T) => R): R;
}
