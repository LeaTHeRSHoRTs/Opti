import { arrType } from './helpers';

export function asArr<T extends readonly _[]>(this: T): Arr.Safe<T> {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    return (this.length >= 1 ? this : null) as Arr.Safe<T>;
}

export function unique<T>(this: T[]): T[] {
    // Sets are unique by default, so convert to set and then back to array
    return [...new Set(this)];
};

export function pluck<T>(this: T[], finderOrIndex: ((v: T) => boolean) | number): T | null {
    if (typeof finderOrIndex === 'number') {
        if (finderOrIndex < 0 || finderOrIndex >= this.length) throw new ParameterError(RangeError, `Index ${finderOrIndex} out of bounds`);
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
    if (index < 0 || index >= this.length) throw new ParameterError(RangeError, `Index ${index} for parameter "index" out of bounds`);
    if (offset <= -this.length || offset >= this.length) throw new ParameterError(RangeError, `Index ${index} for parameter "offset" out of bounds`);

    // Grab the value
    const value = this.splice(index, 1)[0];

    // If it exists, move it by an offset, otherwise return null
    if (value !== undefined) {
        this.splice(index + offset, 0, value);
        return index + offset;
    } else {
        return null;
    }
}

export function relocateTo(this: unknown[], index: number, location: number): number | null {
    if (index < 0 || index >= this.length) throw new ParameterError(RangeError, `Index ${index} for parameter "index" out of bounds`);
    if (location < 0 || location >= this.length) throw new ParameterError(RangeError, `Index ${index} for parameter "location" out of bounds`);

    // Grab the value
    const value = this.splice(index, 1)[0];

    // If it exists, move it to the new position in the array, otherwise return null
    if (value !== undefined) {
        this.splice(location, 0, value);
        return location;
    } else return null;
}

const originalSort = Array.prototype.sort;
export function sortBy<T>(this: T[], order: Arr.SortMode<T>): T[] {
    const copy = [...this];
    if (arrType(this, Date)) {
        switch (order) {
            case "earlier": return originalSort.call(copy, (a, b) => a.getTime() - b.getTime());
            case "later": return originalSort.call(copy, (a, b) => b.getTime() - a.getTime());
        }
    } else if (arrType(this, String)) {
        switch (order) {
            case "alpha": return originalSort.call(copy);
            case "alpha-reverse": return originalSort.call(copy).reverse();
        }
    } else if (arrType(this, Number)) {
        switch (order) {
            case "increasing": return originalSort.call(copy, (a, b) => a - b);
            case "decreasing": return originalSort.call(copy, (a, b) => b - a);
        }
    }

    // oxlint-disable-next-line typescript/require-array-sort-compare
    return copy.sort();
}

export function replace<T>(this: T[], index: number | ((value: T) => boolean), newVal: T): T | null {
    if (typeof index === 'number') {
        if (index < 0 || index >= this.length) throw new ParameterError(RangeError, `Index ${index} out of bounds`);

        const oldVal = this[index];
        this[index] = newVal;

        return oldVal ?? null;
    } else {
        const i = this.findIndex(index);
        if (i === -1) return null;

        const oldVal = this[i];
        this[i] = newVal;

        return oldVal ?? null;
    }
}

export function chunk<T>(this: T[], chunkSize: number): T[][] {
    if (chunkSize <= 0) throw new ParameterError(RangeError, "`Chunks must be at least 1 element long");

    const newArr: T[][] = [];
    let tempArr: T[] = [];

    this.forEach(val => {
        tempArr.push(val);
        if (tempArr.length === chunkSize) {
            newArr.push(tempArr);
            tempArr = []; // Reset tempArr for the next chunk
        }
    });

    // Add the remaining elements in tempArr if any
    if (tempArr.length) {
        newArr.push(tempArr);
    }

    return newArr;
};

export function insert<U>(this: U[], index: number, ...values: U[]): void {
    this.splice(index, 0, ...values);
}