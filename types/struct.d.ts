declare global {
    interface Struct<T = _> {
        toString(): string;
        validate(value: unknown): value is T;
    }

    /**
     * The namespace holding all `Struct` types
     * @opti
     * @since 1.0.0
     */
    namespace Struct {
        /**
         * Unwraps structs, turning all nested `Struct` types into their primitives
         * @opti
         * @since 1.0.0
         */
        type Unwrap<T> =
            T extends Struct<infer U> ? Unwrap<U> :
                T extends readonly unknown[] ? { [K in keyof T]: Unwrap<T[K]> } :
                    T extends object ? { [K in keyof T]: Unwrap<T[K]> } :
                        T;
    }

    interface StructStatic {
        // Simple Data types
        /**
         * Represents the string data type.
         * @opti
         * @since 1.0.0
         */
        String: Struct<string>;
        /**
         * Represents the number data type.
         * @opti
         * @since 1.0.0
         */
        Number: Struct<number>;
        /**
         * Represents the bigint data type.
         * @opti
         * @since 1.0.0
         */
        BigInt: Struct<bigint>;
        /**
         * Represents the boolean data type.
         * @opti
         * @since 1.0.0
         */
        Boolean: Struct<boolean>;
        /**
         * Represents the symbol data type.
         * @opti
         * @since 1.0.0
         */
        Symbol: Struct<symbol>;
        /**
         * Represents any non-null object.
         * @opti
         * @since 1.0.0
         */
        Object: Struct<object>;
        /**
         * Represents the function data type.
         * @opti
         * @since 1.0.0
         */
        Function: Struct<Func>;
        /**
         * Represents any array containing values of any type.
         * @opti
         * @since 1.0.0
         */
        Array: Struct<_[]>;
        /**
         * Represents the null value.
         * @opti
         * @since 1.0.0
         */
        Null: Struct<null>;
        /**
         * Represents the undefined value.
         * @opti
         * @since 1.0.0
         */
        Undefined: Struct<undefined>;
        /**
         * Represents any value without type constraints.
         * @opti
         * @since 1.0.0
         */
        Unknown: Struct;

        // Complex data type construction
        object<T extends Record<Key, Struct>>(obj: T): Struct.Object<T>;

        array<T>(...types: Arr.Present<Struct<T>>): Struct.Array<T>;

        union<T>(...types: Arr.Min<Struct<T>, 2>): Struct.Tuple<T>;

        // Static comparison functions
        /**
         * Compares two `Structs` together
         * @opti
         * @since 1.0.0
         * @param first A struct
         * @param other Another struct to compare to `first`
         * @returns Whether `first` represents the same data structure as `other`
         * @example
         * const struct = Struct.Number;
         * const struct2 = Struct.String;
         * const struct3 = Struct.Number;
         * 
         * if (struct.equals(struct2)) { // false
         *   console.log("Number and String are equal");
         * }
         * 
         * if (struct3.equals(struct)) { // true
         *   console.log("Number and Number are equal")
         * }
         */
        equals<U extends Struct>(first: Struct, other: U): first is U;

        /**
         * Determines whether a value conforms to a data structure
         * @opti
         * @since 1.0.0
         * @param value The value to test
         * @param struct The structure to use as the data structure
         * @returns Whether the value does conform to the data structure
         * @example
         * const struct = Struct.object({
         *   name: Struct.String,
         *   age: Struct.Number
         * });
         * 
         * const data = await fetch("https://domain.com/js")
         *   .then(async (res) => await res.json());
         * 
         * if (Struct.matches(data, struct)) {
         *   console.log("data is a name-age object!");
         *   // The data variable is now typed safely
         *   const { name, age } = data;
         * }
         */
        matches<U>(value: unknown, struct: Struct<U>): value is U;
    }
}

export {};