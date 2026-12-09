declare global {
    /**
     * Represents an instance of the Struct class
     * @opti
     * @since 1.0.0
     */
    interface Struct<T = _> {
        // oxlint-disable-next-line id-match
        readonly __brand: T;

        // oxlint-disable-next-line jsdoc-js/require-example
        /**
         * Returns a string representation of the type for the struct
         * @opti
         * @since 1.0.0
         * @returns A string representation of the type
         */
        toString(): string;
    }

    namespace Struct {
        /**
         * Unwraps structs, turning all nested `Struct` types into their primitives
         *
         * @opti
         * @since 1.0.0
         */
        type Unwrap<T> =
            T extends Struct<infer U>
                ? Unwrap<U>
                : T extends readonly unknown[]
                  ? { [K in keyof T]: Unwrap<T[K]> }
                  : T extends object
                    ? { [K in keyof T]: Unwrap<T[K]> }
                    : T;

        /**
         * Represents a Struct object parsed from a object full of structs
         *
         * @opti
         * @since 1.0.0
         */
        type Object<T extends object> = Struct<Unwrap<T>>;

        /**
         * Represents a Struct array parsed from an array full of structs
         *
         * @opti
         * @since 1.0.0
         */
        type Array<T extends Struct> = Struct<Unwrap<T>[]>;
    }

    /**
     * Represents the static properties of the global Struct object
     * @opti
     * @since 1.0.0
     */
    interface StructStatic {
        // Simple Data types
        /**
         * Represents the string data type.
         *
         * @opti
         * @since 1.0.0
         */
        readonly String: Struct<string>;
        /**
         * Represents the number data type.
         *
         * @opti
         * @since 1.0.0
         */
        readonly Number: Struct<number>;
        /**
         * Represents the bigint data type.
         *
         * @opti
         * @since 1.0.0
         */
        readonly BigInt: Struct<bigint>;
        /**
         * Represents the boolean data type.
         *
         * @opti
         * @since 1.0.0
         */
        readonly Boolean: Struct<boolean>;
        /**
         * Represents the symbol data type.
         *
         * @opti
         * @since 1.0.0
         */
        readonly Symbol: Struct<symbol>;
        /**
         * Represents any non-null object.
         *
         * @opti
         * @since 1.0.0type Object<T extends object> = Struct<Unwrap<T>>;
         */
        readonly Object: Struct<object>;
        /**
         * Represents the function data type.
         *
         * @opti
         * @since 1.0.0
         */
        readonly Function: Struct<Func>;
        /**
         * Represents any array containing values of any type.
         *
         * @opti
         * @since 1.0.0
         */
        readonly Array: Struct<_[]>;
        /**
         * Represents the null value.
         *
         * @opti
         * @since 1.0.0
         */
        readonly Null: Struct<null>;
        /**
         * Represents the undefined value.
         *
         * @opti
         * @since 1.0.0
         */
        readonly Undefined: Struct<undefined>;
        /**
         * Represents any value without type constraints.
         *
         * @opti
         * @since 1.0.0
         */
        readonly Unknown: Struct;

        // Complex data type construction
        /**
         * Creates a struct object
         *
         * @opti
         * @since 1.0.0
         * @param obj The struct object
         * @returns A struct representing the object created
         * @example
         * const person = Struct.object({
         *   name: Struct.String,
         *   age: Struct.Number
         * });
         *
         * Struct.matches({ name: "John", age: 25 }, person); // true
         * Struct.matches({ name: "John", age: "25" }, person); // false
         */
        object<T extends Record<Key, Struct>>(obj: T): Struct.Object<T>;

        /**
         * Creates a struct array that can contain `types`
         *
         * @opti
         * @since 1.0.0
         * @param types The types that can be included in the array
         * @returns A struct representing an array that can contain the specified types
         * @example
         * const values = Struct.array(Struct.String, Struct.Number);
         *
         * Struct.matches(["hello", 123], values); // true
         * Struct.matches(["hello", true], values); // false
         */
        array<T extends readonly Struct[]>(...types: Arr.Present<T[number]>): Struct.Array<T[number]>;
        
        /**
         * Creates a struct representing a union of multiple types
         *
         * @opti
         * @since 1.0.0
         * @param types The structs that make up the union
         * @returns A struct representing any of the specified types
         * @example
         * const value = Struct.union(Struct.String, Struct.Number);
         *
         * Struct.matches("hello", value); // true
         * Struct.matches(123, value); // true
         * Struct.matches(true, value); // false
         */
        union<const T extends readonly [Struct, Struct, ...Struct[]]>(...types: T): Struct<T[number]>;

        // Static comparison functions
        /**
         * Compares two `Structs` together
         *
         * @opti
         * @since 1.0.0
         * @param first A struct
         * @param other Another struct to compare to `first`
         * @returns Whether `first` represents the same data structure as `other`
         * @example
         *     const struct = Struct.Number;
         *     const struct2 = Struct.String;
         *     const struct3 = Struct.Number;
         *
         *     if (struct.equals(struct2)) {
         *         // false
         *         console.log("Number and String are equal");
         *     }
         *
         *     if (struct3.equals(struct)) {
         *         // true
         *         console.log("Number and Number are equal");
         *     }
         *
         */
        equals<U extends Struct>(first: Struct, other: U): first is U;

        /**
         * Determines whether a value conforms to a data structure
         *
         * @opti
         * @since 1.0.0
         * @param value The value to test
         * @param struct The structure to use as the data structure
         * @returns Whether the value does conform to the data structure
         * @example
         *     const struct = Struct.object({
         *         name: Struct.String,
         *         age: Struct.Number
         *     });
         *
         *     const data = await fetch("https://domain.com/js").then(
         *         async (res) => await res.json()
         *     );
         *
         *     if (Struct.matches(data, struct)) {
         *         console.log("data is a name-age object!");
         *         // The data variable is now typed safely
         *         const { name, age } = data;
         *     }
         *
         */
        matches<U>(value: unknown, struct: Struct<U>): value is Struct.Unwrap<U>;
    }
}

export {};
