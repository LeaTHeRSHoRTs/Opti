/**
 * The constructor for runtime errors
 * @opti
 * @since 1.0.0
 */
interface RuntimeErrorConstructor {
    new (message?: string, cause?: unknown): RuntimeError;
    readonly prototype: RuntimeError;
}

/**
 * The class representing runtime errors
 * @opti
 * @since 1.0.0
 */
interface RuntimeError {
    name: 'RuntimeError';
    message: string;
    stack: string | undefined;
    cause?: unknown;

    // oxlint-disable-next-line jsdoc-js/require-example
    /** 
     * Returns a string representation of this instance
     * @opti
     * @since 1.0.0
     * @returns A string representation of the instance
     */
    toString(): string;
}

/**
 * The `ErrorClass` interface represents an error in opti
 * @opti
 * @since 1.0.0
 */
interface ErrorClass {
    new (...args: ConstructorParameters<ErrorConstructor>): Error;
}

/**
 * The `AssertionErrorClass` interface represents an AssertionError in opti
 * @opti
 * @since 1.0.0
 */
interface AssertionErrorClass {
    new (message?: string): Error;
}