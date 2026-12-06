import { ParameterError } from "./errors";

function arrType<
    T extends
        | Class.Constructor
        | StringConstructor
        | NumberConstructor
        | BooleanConstructor
        | SymbolConstructor
>(array: unknown[], type: T): array is Unboxed<T>[] {
    return array.every((v) =>
        type === String
            ? typeof v === "string"
            : type === Number
                ? typeof v === "number"
                : type === Boolean
                    ? typeof v === "boolean"
                    : type === Symbol
                        ? typeof v === "symbol"
                        : v instanceof type
    );
}

export function asArr<T extends readonly _[]>(this: T): Arr.Safe<T> {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    return (this.length >= 1 ? this : null) as Arr.Safe<T>;
}

export function unique<T>(this: T[]): T[] {
    // Sets are unique by default, so convert to set and then back to array
    return [...new Set(this)];
}

export function pluck<T>(this: T[], finderOrIndex: ((v: T) => boolean) | number): T | null {
    if (typeof finderOrIndex === "number") {
        if (!Number.isInteger(finderOrIndex) || finderOrIndex < 0 || finderOrIndex >= this.length)
            throw new ParameterError(RangeError, `Index ${finderOrIndex} out of bounds`);
        return this[finderOrIndex] ?? null;
    } else {
        // Find the index of the item
        const res = this.findIndex(finderOrIndex);

        // Couldn't find the item
        if (res === -1) return null;

        // Grab the item, then return it if it's not undefined
        const [item] = this.splice(res, 1);
        return item ?? null;
    }
}

export function pluckLast<T>(this: T[], finder: (v: T) => boolean): T | null {
    const index = this.map(finder).lastIndexOf(true);

    if (index === -1) return null;

    return this.splice(index, 1)[0] as T;
}

export function relocate(this: unknown[], index: number, offset: number): number | null {
    if (index < 0 || index >= this.length)
        throw new ParameterError(RangeError, `Index ${index} for parameter "index" out of bounds`);

    const destination = index + offset;
    if (!Number.isInteger(destination) || destination < 0 || destination >= this.length)
        return null;

    // Check and grab the value
    if (!(index in this)) return null;
    const value = this.splice(index, 1)[0];

    this.splice(destination, 0, value);
    return destination;
}

export function relocateTo(this: unknown[], index: number, location: number): number | null {
    if (!Number.isInteger(index) || index < 0 || index >= this.length)
        throw new ParameterError(RangeError, `Index ${index} for parameter "index" out of bounds`);
    if (!Number.isInteger(location) || location < 0 || location >= this.length)
        throw new ParameterError(
            RangeError,
            `Index ${index} for parameter "location" out of bounds`
        );

    // Check and grab the value
    if (!(index in this)) return null;
    const value = this.splice(index, 1)[0];

    // Move it to the new position in the array, otherwise return null
    this.splice(location, 0, value);
    return location;
}

const originalSort = Array.prototype.sort;
export function sortBy<T>(this: T[], order: Arr.SortMode<T>): T[] {
    const copy = [...this];
    if (arrType(this, Date)) {
        switch (order) {
            case "earlier":
                return originalSort.call(copy, (a, b) => a.getTime() - b.getTime());
            case "later":
                return originalSort.call(copy, (a, b) => b.getTime() - a.getTime());
        }
    } else if (arrType(this, String)) {
        switch (order) {
            case "alpha":
                return originalSort.call(copy);
            case "alpha-reverse":
                return originalSort.call(copy).reverse();
        }
    } else if (arrType(this, Number)) {
        switch (order) {
            case "increasing":
                return originalSort.call(copy, (a, b) => a - b);
            case "decreasing":
                return originalSort.call(copy, (a, b) => b - a);
        }
    }

    // oxlint-disable-next-line typescript/require-array-sort-compare
    return copy.sort();
}

export function replace<T>(
    this: T[],
    index: number | ((value: T) => boolean),
    newVal: T
): T | null {
    if (typeof index === "number") {
        if (!Number.isInteger(index) || index < 0 || index >= this.length)
            throw new ParameterError(RangeError, `Index ${index} out of bounds`);

        if (!(index in this)) return null;

        const oldVal = this[index] as T;
        this[index] = newVal;

        return oldVal;
    } else {
        const i = this.findIndex(index);
        if (i === -1) return null;

        const oldVal = this[i] as T;
        this[i] = newVal;

        return oldVal;
    }
}

export function chunk<T>(this: T[], chunkSize: number): T[][] {
    if (!Number.isInteger(chunkSize) || chunkSize <= 0)
        throw new ParameterError(
            RangeError,
            "`Chunks must be at least 1 element long and cannot be NaN"
        );

    const newArr: T[][] = [];

    for (let i = 0; i < this.length; i += chunkSize) {
        newArr.push(this.slice(i, i + chunkSize));
    }

    return newArr;
}

export function insert<U>(this: U[], index: number, ...values: U[]): void {
    if (!Number.isInteger(index) || index < 0 || index > this.length)
        throw new ParameterError(RangeError, `Index ${index} out of bounds`);

    this.splice(index, 0, ...values);
}
