interface ErrorConstructorOf<Inst extends Error = Error> {
    new (message?: string, options?: ErrorOptions): Inst;
    readonly prototype: Inst;
}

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
    stack?: string;
    cause?: unknown;

    // oxlint-disable-next-line esdoc/require-example
    /** 
     * Returns a string representation of this instance
     * @opti
     * @since 1.0.0
     * @returns A string representation of the instance
     */
    toString(): string
}

interface UnknownError extends Error {}
interface UnknownErrorConstructor extends ErrorConstructorOf<UnknownError> {}

interface DebouncedError extends Error {}
interface DebouncedErrorConstructor extends ErrorConstructorOf<DebouncedError> {}

interface NotImplementedError extends Error {}
interface NotImplementedErrorConstructor extends ErrorConstructorOf<NotImplementedError> {}

interface AccessError extends Error {}
interface AccessErrorConstructor extends ErrorConstructorOf<AccessError> {}

interface AssertionError extends Error {}
interface AssertionErrorConstructor extends ErrorConstructorOf<AssertionError> {}

interface FetchError extends Error {}
interface FetchErrorConstructor extends ErrorConstructorOf<FetchError> {}

interface CloneError extends Error {}
interface CloneErrorConstructor extends ErrorConstructorOf<CloneError> {}

interface HierarchyError extends Error {}
interface HierarchyErrorConstructor extends ErrorConstructorOf<HierarchyError> {}

interface NumberError extends Error {}
interface NumberErrorConstructor extends ErrorConstructorOf<NumberError> {}

interface NumberTooSmallError extends Error {}
interface NumberTooSmallErrorConstructor extends ErrorConstructorOf<NumberTooSmallError> {}

interface NumberTooLargeError extends Error {}
interface NumberTooLargeErrorConstructor extends ErrorConstructorOf<NumberTooLargeError> {}

interface RegistryError extends Error {}
interface RegistryErrorConstructor extends ErrorConstructorOf<RegistryError> {}

interface UnnecessaryError extends Error {}
interface UnnecessaryErrorConstructor extends ErrorConstructorOf<UnnecessaryError> {}

interface InvalidSelectorError extends SyntaxError {}
interface InvalidSelectorErrorConstructor extends ErrorConstructorOf<InvalidSelectorError> {}

interface FloatingNumberError extends NumberError {}
interface FloatingNumberErrorConstructor extends ErrorConstructorOf<FloatingNumberError> {}

interface DuplicateIDError extends Error {}
interface DuplicateIDErrorConstructor extends ErrorConstructorOf<DuplicateIDError> {}