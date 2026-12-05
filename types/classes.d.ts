/**
 * Represents an "instance" of the enum fake object
 *
 * @opti
 * @since 1.0.0
 */
type EnumInstance<T extends readonly string[]> = {
    readonly [K in T[number]]: symbol;
} & {
    // eslint-disable-next-line jsdoc-js/require-example
    /**
     * Provides iteration over th enum's elements.
     *
     * @opti
     * @since 1.0.0
     * @returns An IterableIterator
     */
    [Symbol.iterator](): IterableIterator<T[number]>;
};

/**
 * The constructor for the `Future` class, which is a type-safe `Promise`
 *
 * @opti
 * @since 1.0.0
 */
interface FutureConstructor extends PromiseConstructor {
    new <T, R extends Error = Error>(
        executor: (resolve: (value: T) => void, reject: (err?: R) => void) => void
    ): Future<T, R>;
}

/**
 * The manifest of the main opti registry
 *
 * @opti
 * @since 1.0.0
 */
interface RegistryManifest {
    readonly HTML_TAGS: { [T in HTMLTag]: Class<HTMLElementOf<T>> };
    readonly SVG_TAGS: { [T in SVGTag]: Class<SVGElementOf<T>> };
    readonly MATHML_TAGS: { [T in MathMLTag]: Class<MathMLElementOf<T>> };
}

/**
 * The types for the `Future` class
 *
 * @opti
 * @since 1.0.0
 */
interface Future<T, R extends Error = Error> extends Promise<T> {
    /**
     * Attaches callbacks for the resolution and/or rejection of the {@linkcode Future}
     *
     * @opti
     * @since 1.0.0
     * @param onfulfilled Called when the {@linkcode Future} is fulfilled, receiving its resolved
     *   value
     * @param onrejected Called when the {@linkcode Future} is rejected, receiving its rejection
     *   reason
     * @returns A {@linkcode Future} resolved with the result of the executed callback
     * @example
     *     const future: Future<number, Error> = new Future((resolve, reject) => {
     *         if (Math.random() > 0.5) resolve(42);
     *         else reject(new Error("Something went wrong"));
     *     });
     *
     *     future.then((value: number) => {
     *         return value * 2;
     *     });
     *
     */
    then<TResult1 = T, TResult2 = never>(
        onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | null,
        onrejected?: ((reason: R) => TResult2 | PromiseLike<TResult2>) | null
    ): Future<TResult1 | TResult2, R>;

    /**
     * Attaches a callback for only the rejection of the {@linkcode Future}
     *
     * @opti
     * @since 1.0.0
     * @param onrejected The callback to execute if the {@linkcode Future} is rejected, receiving
     *   its rejection reason
     * @returns A Future that resolves with the result of the callback or propagates an unhandled
     *   rejection
     * @example
     *     const future: Future<number, Error> = new Future((resolve, reject) => {
     *         if (Math.random() > 0.5) resolve(42);
     *         else reject(new Error("Something went wrong"));
     *     });
     *
     *     future.catch((error: Error) => {
     *         console.error(error.message);
     *         return 0;
     *     });
     *
     */
    catch<TResult = never>(
        onrejected?: ((reason: R) => TResult | PromiseLike<TResult>) | null
    ): Future<T | TResult, R>;

    /**
     * Attaches a callback that is invoked when the {@linkcode Future} is settled (fulfilled or
     * rejected)
     *
     * @opti
     * @since 1.0.0
     * @param onfinally The callback to execute after the Future settles, regardless of its outcome
     * @returns A {@linkcode Future} that preserves the original outcome unless the callback throws
     *   an error or returns a rejected Promise
     * @example
     *     const future: Future<number, Error> = new Future((resolve, reject) => {
     *         if (Math.random() > 0.5) resolve(42);
     *         else reject(new Error("Something went wrong"));
     *     });
     *
     *     future.finally(() => {
     *         console.log("Future settled");
     *     });
     *
     */
    finally(onfinally?: (() => void) | null): Future<T, R>;
}
