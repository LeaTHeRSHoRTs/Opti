import { AssertionError, ParameterError } from "./errors";

export function assert(condition: boolean, reason?: string): asserts condition {
    if (!condition) throw new AssertionError(reason);
}

export function sleep(ms: number): Future<void> {
    if (ms <= 0) throw new RangeError("Invalid timeout value (must be greater than 0)");
    return new Promise((res, _) => setTimeout(res, ms));
}

export function isEmpty<T>(val: T): val is Empty<T> {
    // Generic type checking
    if (val === null || val === undefined || val === false || val === "") return true;

    // Number checking
    if (typeof val === "number") return val === 0 || Number.isNaN(val);

    // Array checking
    if (Array.isArray(val) && val.length === 0) return true;

    if (val instanceof Map || val instanceof Set) {
        return val.size === 0; // size check works for these types
    }

    // Object checking
    if (typeof val === "object") {
        const proto = Object.getPrototypeOf(val);
        const isPlain = proto === Object.prototype || proto === null;
        return isPlain && Object.keys(val).length === 0;
    }

    return false;
}

export function Tuple<T extends unknown[]>(...values: T): T {
    return values;
}

export function Enum<T extends readonly string[]>(...values: T): EnumInstance<T> {
    const obj = {} as EnumInstance<T>;

    values.forEach((val) => {
        if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(val)) {
            throw new ParameterError(SyntaxError, "Enum values must be defined and may only be the characters A-Z, a-z, 0-9, _ and $"
            );
        } else if (Object.prototype.hasOwnProperty.call(obj, val)) {
            throw new ParameterError(SyntaxError, "Enum members may only be unique");
        }

        Object.defineProperty(obj, val, {
            value: Symbol(val),
            enumerable: true,
            configurable: false,
            writable: false
        });
    });

    // Add iterator
    Object.defineProperty(obj, Symbol.iterator, {
        enumerable: false,
        value: function* (): IterableIterator<T[number]> {
            for (const val of values) {
                yield val;
            }
        }
    });

    return obj;
}
