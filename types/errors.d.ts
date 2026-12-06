/**
 * The constructor for runtime errors
 *
 * @opti
 * @since 1.0.0
 */
interface RuntimeErrorConstructor {
    new (message?: string, cause?: unknown): RuntimeError;
    readonly prototype: RuntimeError;
}

/**
 * The class representing runtime errors
 *
 * @opti
 * @since 1.0.0
 */
interface RuntimeError {
    name: "RuntimeError";
    message: string;
    stack: string | undefined;
    cause?: unknown;

    // oxlint-disable-next-line jsdoc-js/require-example
    /**
     * Returns a string representation of this instance
     *
     * @opti
     * @since 1.0.0
     * @returns A string representation of the instance
     */
    toString(): string;
}

/**
 * The `ErrorClass` interface represents an error in opti
 *
 * @opti
 * @since 1.0.0
 */
interface ErrorClass {
    new (...args: ConstructorParameters<ErrorConstructor>): Error;
}

/**
 * The ParameterErrorClass interface represents a ParameterError in opti
 *
 * @opti
 * @since 1.0.0
 */
interface ParameterErrorClass {
    new <T extends Class<Error> | null>(
        error: T,
        message?: string,
        options?: ErrorOptions
    ): ParameterError<T>;
}

/**
 * Represents an instance of the `ParameterError` class
 *
 * @opti
 * @since 1.0.0
 */
interface ParameterError<T extends Class<Error> | null> extends Error {
    readonly error: T;
}

/**
 * The `AssertionErrorClass` interface represents an AssertionError in opti
 *
 * @opti
 * @since 1.0.0
 */
interface AssertionErrorClass {
    new (message?: string): Error;
}
