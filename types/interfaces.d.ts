/**
 * Represents a version
 *
 * @opti
 * @since 1.0.0
 */
interface Version {
    /**
     * The major version
     *
     * @opti
     * @since 1.0.0
     */
    major: number;

    /**
     * The minor version
     *
     * @opti
     * @since 1.0.0
     */
    minor: number;

    /**
     * The patch number
     *
     * @opti
     * @since 1.0.0
     */
    patch: number;

    // oxlint-disable-next-line jsdoc-js/require-example
    /**
     * Returns a string representation of the version
     *
     * @opti
     * @since 1.0.0
     * @param includePatch Whether to include the patch number. defaults to true
     * @returns A string representation of the version
     */
    toString(includePatch?: boolean): string;
}

/**
 * The `Opti` object's interface
 *
 * @opti
 * @since 1.0.0
 */
interface Opti {
    /**
     * Returns the version that opti is currently on
     *
     * @opti
     * @since 1.0.0
     * @returns A version object with version details
     * @example
     *     const version = Opti.version();
     *     console.log(version.major); // 1
     *
     */
    version(this: void): Version;
}

/**
 * The interface for all of the possible options for element copying
 *
 * @opti
 * @since 1.0.0
 */
interface ElementCopyOptions {
    /**
     * Defines if the new element should have everything that the previous element had. Defaults to
     * `false`.
     *
     * @opti
     * @since 1.0.0
     */
    copyAll?: boolean;

    /**
     * Defines if the new element should have the same children. Defaults to `false`.
     *
     * If `copyAttributes` is set to `true`, this property is also set to `true`, regardless of
     * whether this property is set to `false` or not
     *
     * @opti
     * @since 1.0.0
     */
    copyChildren?: boolean;

    /**
     * Defines if the new element should have the same attributes. Defaults to `true`.
     *
     * @opti
     * @since 1.0.0
     */
    copyAttributes?: boolean;

    /**
     * Defines if the new element should have the same styles. Defaults to `true`.
     *
     * If `copyAttributes` is set to `true`, this property is also set to `true`, regardless of
     * whether this property is set to `false` or not
     *
     * @opti
     * @since 1.0.0
     */
    copyStyles?: boolean;

    /**
     * The fallback ID to use if the copied element has an ID
     * Use null to bypass the ID restriction on {@linkcode Element.$copy}
     *
     * @opti
     * @since 1.0.0
     */
    fallbackId?: string | null;
}

/**
 * The interface for the input element's `val` property
 *
 * @opti
 * @since 1.0.0
 */
interface InputValueAccessor {
    /**
     * Returns the input's value as a string.
     *
     * @opti
     * @since 1.0.0
     * @returns The input's value as a string
     * @example
     *     const input = document.$("form > input#target");
     *     console.log(input.val.asString());
     *
     */
    asString(): string;

    /**
     * Returns the input's value as a number, or `null` if it cannot be parsed as a valid number.
     *
     * @opti
     * @since 1.0.0
     * @returns The parsed number, or `null` if the value is invalid.
     * @example
     *     const input = document.$("form > input#target");
     *     console.log(input.val.asString());
     *
     */
    asNumber(): number | null;

    /**
     * Returns the input's value as a boolean using JavaScript truthiness, or null if the string
     * can't be converted. Truthy values are considered to be 'true' and '1', and falsy values are
     * considered to be 'false' and '0'
     *
     * @opti
     * @since 1.0.0
     * @returns The input's value converted to a boolean, or null if it can't be converted.
     * @example
     *     const input = document.$("form > input#target");
     *     console.log(input.val.asString());
     *
     */
    asBoolean(): boolean | null;

    /**
     * Returns the input's value as a `Date`, or `null` if it cannot be parsed as a valid date does
     * not conform to a valid date string
     *
     * @opti
     * @since 1.0.0
     * @returns The parsed date, or `null` if the value is invalid.
     * @example
     *     const input = document.$("form > input#target");
     *     console.log(input.val.asDate());
     *
     */
    asDate(): Date | null;

    /**
     * Returns the input's value converted to the type inferred from its format. Falls back to a
     * string if no other supported type can be inferred.
     *
     * @opti
     * @since 1.0.0
     * @returns The value converted to an inferred type.
     * @example
     *     const input = document.$("form > input#target");
     *     console.log(input.val.inferred()); // If input.value is "3", returns the number 3
     *
     */
    inferred(): Date | number | boolean | string;

    /**
     * Returns the inferred type of the input's value, using type names that differ from those
     * returned by `typeof`.
     *
     * @opti
     * @since 1.0.0
     * @returns The input element's type.
     * @example
     *     const input = document.$("form > input#target");
     *     console.log(input.val.type); // "text", "number", "date", etc.
     *
     */
    get type(): "string" | "number" | "date" | "boolean";
}

/**
 * The options for a ParameterError
 *
 * @opti
 * @since 1.0.0
 */
interface ParameterErrorOptions extends ErrorOptions {
    error?: Class<Error>;
}
