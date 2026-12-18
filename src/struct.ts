import { unique } from "./arrays";
import call from "./helpers";

type _StructType =
    | {
        kind: "primitive";
        type: Primitive | "null" | "any";
    } | {
        kind: "array";
        element: _StructType;
    } | {
        kind: "object";
        element: Map<PropertyKey, _StructType>;
    } | {
        kind: "union";
        elements: _StructType[];
    };

export class Struct<T = _> {
    declare readonly __brand: T;

    #rep: string;
    #type: _StructType;
    #validator: (value: unknown) => value is T;

    private constructor(type: _StructType, validator: (value: unknown) => value is T) {
        this.#rep = Struct.stringify(type);
        this.#type = type;
        this.#validator = validator;
    }

    // Private helpers
    private static stringify(rep: _StructType): string {
        switch (rep.kind) {
            case "primitive":
                return rep.type;
            case "union":
                if (rep.elements.length === 1) return Struct.stringify(rep.elements[0]!);
                return `(${rep.elements
                    .map((e) => Struct.stringify(e))
                    .sort()
                    .join(" | ")})`;
            case "array":
                return Struct.stringify(rep.element) + "[]";
            case "object":
                return `{ ${[...rep.element.entries()]
                    .map(([key, value]) => `${JSON.stringify(key)}: ${Struct.stringify(value)}`)
                    .sort()
                    .join(", ")} }`;
        }
    }

    // All the simple types
    public static String: Struct<string> = new this({ kind: "primitive", type: "string" }, (v) => typeof v === "string");
    public static Number: Struct<number> = new this({ kind: "primitive", type: "number" }, (v) => typeof v === "number");
    public static BigInt: Struct<bigint> = new this({ kind: "primitive", type: "bigint" }, (v) => typeof v === "bigint");
    public static Boolean: Struct<boolean> = new this({ kind: "primitive", type: "boolean" }, (v) => typeof v === "boolean");
    public static Symbol: Struct<symbol> = new this({ kind: "primitive", type: "symbol" }, (v) => typeof v === "symbol");
    public static Object: Struct<object> = new this(
        { kind: "primitive", type: "object" },
        (v): v is object => typeof v === "object" && v !== null && !Array.isArray(v)
    );
    public static Function: Struct<Func> = new this({ kind: "primitive", type: "function" }, (v): v is Func => typeof v === "function");
    public static Array: Struct<_[]> = new this({ kind: "array", element: { kind: "primitive", type: "any" } }, (v) => Array.isArray(v));
    public static Null: Struct<null> = new this({ kind: "primitive", type: "null" }, (v) => v === null);
    public static Undefined: Struct<undefined> = new this({ kind: "primitive", type: "undefined" }, (v) => v === undefined);
    public static Unknown: Struct = new this({ kind: "primitive", type: "any" }, (v): v is unknown => true);

    // Instance methods
    public toString(): string {
        return this.#rep;
    }

    // Static methods
    public static equals<U extends Struct>(value: Struct, other: U): value is U {
        return value.#rep === other.#rep;
    }

    public static matches<U>(value: unknown, struct: Struct<U>): value is U {
        return struct.#validator(value);
    }

    public static object<U extends Record<Key, Struct>>(obj: U): Struct.Object<U> {
        const children = new Map<Key, _StructType>();

        // Map over the properties
        for (const key of Reflect.ownKeys(obj)) {
            const child = obj[key];

            if (child === undefined) continue;
            children.set(key, child.#type);
        }

        return new this(
            {
                kind: "object",
                element: children
            },
            (v): v is Struct.Unwrap<U> => {
                if (typeof v !== "object" || v === null || Array.isArray(v)) return false;

                return Reflect.ownKeys(obj).every((key) => {
                    const child = obj[key];

                    if (child === undefined) return true;

                    return key in v && child.#validator((v as Record<PropertyKey, unknown>)[key]);
                });
            }
        );
    }

    public static array<T>(...array: Arr.Present<Struct<T>>): Struct<T[]> {
        return new this(
            {
                kind: "array",
                element: { kind: "union", elements: call(unique, array).map((v) => v.#type) }
            },
            (value): value is T[] => {
                return Array.isArray(value) && value.every((w) => array.some((x) => x.#validator(w)));
            }
        );
    }

    public static union<const U extends readonly [Struct, Struct, ...Struct[]]>(
        ...types: U
    ): Struct<Struct.Unwrap<U[number]>> {
        return new this(
            {
                kind: "union",
                elements: types.map((v) => v.#type)
            },
            (v): v is Struct.Unwrap<U[number]> =>
                types.some((e) => e.#validator(v))
        );
    }

    // Conversion
    // public static of(value: string): Struct<string>;
    // public static of(value: number): Struct<number>;
    // public static of(value: object): Struct<object>;
    // public static of(value: symbol): Struct<symbol>;
    // public static of(value: boolean): Struct<boolean>;
    // public static of<T>(value: T): Struct<T> {
    //     switch (typeof value) {
    //         case "string":
    //             return Struct.String;
    //         case "number":
    //             return Struct.Number;
    //         case "bigint":
    //             return Struct.BigInt;
    //         case "boolean":
    //             return Struct.Boolean;
    //         case "symbol":
    //             return Struct.Symbol;
    //         case "undefined":
    //             return Struct.Undefined;
    //         case "object":
    //             if (value === null) return Struct.Null;
    //             if (Array.isArray(value)) return Struct.array(...value.map(v => Struct.of(v)));

    //             return Struct.object(
    //                 Object.fromEntries<Struct<T>>(
    //                     Reflect.ownKeys(value).map(key => [
    //                         key,
    //                         Struct.of(value[key])
    //                     ])
    //                 )
    //             );
    //         case "function":
    //             return Struct.Function;
    //         default:
    //             return Struct.Unknown;
    //     }
}
