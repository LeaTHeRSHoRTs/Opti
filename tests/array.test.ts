import "opti";
import { expectParameterError } from "./helpers";

describe("Array.unique", () => {
    it("should filter out the non-unique values", () => {
        const arr = [1, 2, 2, 3];
        expect(arr.unique()).toStrictEqual([1, 2, 3]);
    });

    it("should be able to handle arrays of multiple types", () => {
        const arr = [1, 2, true, true, 1, 3, "a", "b", false, 3, "a"];
        expect(arr.unique()).toEqual([1, 2, true, 3, "a", "b", false]);
    });

    it("should handle sparse arrays", () => {
        const arr = [1, 2, 3];
        delete arr[1];

        const result = arr.unique();
        // Undefined represents the hole in the array (the hole ins't undefined)
        expect(result).toEqual([1, undefined, 3]);
    });
});

describe("Array.chunk", () => {
    it("should turn a normal array into a multidimensional array", () => {
        const arr = [1, 2, 3, 4, 5];
        const newArr = arr.chunk(2);

        expect(newArr).toStrictEqual([[1, 2], [3, 4], [5]]);
    });

    it("should turn a multidimensional array into a more multidimensional array", () => {
        const arr = [
            [1, 2],
            [3, 4],
            [5, 6],
            [7, 8]
        ];
        const newArr = arr.chunk(2);

        expect(newArr).toStrictEqual([
            [
                [1, 2],
                [3, 4]
            ],
            [
                [5, 6],
                [7, 8]
            ]
        ]);
    });

    it("should handle sparse arrays", () => {
        const arr = [1, 2, 3, 4];
        delete arr[1];

        const result = arr.chunk(2);
        //@ts-expect-error
        expect(1 in result[0]).toBe(false);
        expect(result).toHaveLength(2);
        expect(result[0]).toHaveLength(2);
        expect(result[1]).toHaveLength(2);
    });

    it.each([0, -1, -2, -Infinity])("should throw a RangeError for invalid chunk size %i", (size) =>
        expect(() => [1, 2, 3].chunk(size)).toThrow(expectParameterError(RangeError))
    );
});

describe("Array.pluck", () => {
    let arr: (number | string | boolean)[] = [1, true, 3, 4, false, 5];

    beforeEach(() => {
        arr = [1, true, 3, 4, false, 5];
    });

    it("should be able to handle number parameters", () => {
        expect(arr.pluck(0)).toBe(1);
        expect(arr.pluck(1)).toBe(true);
        expect(arr.pluck(arr.length - 1)).toBe(5);
    });

    it("should be able to take values from arrays", () => {
        const val = arr.pluck((v) => typeof v === "boolean");
        expect(val).toBe(true);
        expect(arr).not.toContain(true);
    });

    it("should gracefully handle errors when the value isn't available", () => {
        const val = arr.pluck((v) => typeof v === "function" && v === true);
        expect(val).toBe(null);
        expect(arr).toContain(true);
    });

    it.each([-1, 6, 100, -Infinity, Infinity])(
        "should throw a RangeError for invalid index %i",
        (index) => expect(() => [1, 2, 3, 4, 5].pluck(index)).toThrow(expectParameterError(RangeError))
    );

    it("should throw a RangeError when accessing an empty array", () => {
        expect(() => [].pluck(0)).toThrow(expectParameterError(RangeError));
    });

    it("should return null for undefined array elements", () => {
        const values = [undefined];

        expect(values.pluck(0)).toBe(null);
        expect(values.pluck((val) => val === undefined)).toBe(null);
    });
});

describe("Array.pluckLast", () => {
    let arr: (number | string | boolean)[];

    beforeEach(() => {
        arr = [1, true, 3, 4, false, 5];
    });

    it("should be able to take values from arrays", () => {
        const val = arr.pluckLast((v) => typeof v === "boolean");
        expect(val).toBe(false);
        expect(arr).not.toContain(false);
    });

    it("should return null when the item is not found", () => {
        const val = arr.pluckLast((v) => v === 7);
        expect(val).toBe(null);
        expect(arr).toStrictEqual([1, true, 3, 4, false, 5]);
    });

    it("should not convert undefined to null", () => {
        const undefArr = [1, undefined, 3];

        expect(undefArr.pluckLast((v) => v === undefined)).toBeUndefined();
        expect(undefArr).toEqual([1, 3]);
    });

    it("should handle sparse arrays correctly", () => {
        const holeArr = [1, 2, 3];
        delete holeArr[2];

        expect(holeArr.pluckLast((v) => v === 1)).toBe(1);
        expect(holeArr).toHaveLength(2);
    });
});

describe("Array.insert", () => {
    it("should be able to insert elements into an array at index", () => {
        const arr = [1, 2, 3, 5];
        arr.insert(3, 4);
        expect(arr).toStrictEqual([1, 2, 3, 4, 5]);
    });

    it("should be able to push multiple values", () => {
        const arr = [1, 2, 3, 7];
        arr.insert(3, 4, 5, 6);
        expect(arr).toStrictEqual([1, 2, 3, 4, 5, 6, 7]);
    });

    it("should handle sparse arrays", () => {
        const arr = [1, 2, 3];
        delete arr[1];

        arr.insert(1, 4);

        expect(1 in arr).toBe(true);
        expect(2 in arr).toBe(false);
        // Undefined represents the hole in the array (the hole ins't undefined)
        expect(arr).toEqual([1, 4, undefined, 3]);
    });

    it.each([-1, -Infinity, Infinity])(
        "should throw a ParameterError for invalid index value %i",
        (index) => {
            expect(() => [1, 2, 3].insert(index, 4)).toThrow(expectParameterError(RangeError));
        }
    );
});

describe("Array.relocate", () => {
    it("should relocate a value backwards by an offset", () => {
        const arr = ["A", "B", "D", "C"];
        const location = arr.relocate(3, -1);
        expect(arr).toStrictEqual(["A", "B", "C", "D"]);
        expect(location).toBe(2);
    });

    it("should relocate a value forward by an offset", () => {
        const arr = ["A", "B", "D", "C"];
        const location = arr.relocate(2, 1);

        expect(arr).toStrictEqual(["A", "B", "C", "D"]);
        expect(location).toBe(3);
    });

    it("should handle sparse arrays", () => {
        const arr = [1, 2, 3];
        delete arr[1];

        expect(arr.relocate(1, -1)).toBe(null);
        expect(1 in arr).toBe(false);
        expect(arr).toHaveLength(3);
    });

    it.each([-Infinity, Infinity])(
        "should handle the invalid offset %i by returning null",
        (offset) => {
            const arr = [1, 2, 3];

            expect(arr.relocate(0, offset)).toBe(null);
            expect(arr).toStrictEqual([1, 2, 3]);
        }
    );

    it.each([-Infinity, Infinity])("should handle the invalid index %i by throwing", (index) => {
        const arr = [1, 2, 3];

        expect(() => arr.relocate(index, 1)).toThrow(expectParameterError(RangeError));
        expect(arr).toStrictEqual([1, 2, 3]);
    });
});

describe("Array.relocateTo", () => {
    it("should be able to relocate a value to an index", () => {
        const arr = ["A", "B", "D", "C"];
        arr.relocateTo(3, 2);
        expect(arr).toStrictEqual(["A", "B", "C", "D"]);
    });

    it("should handle sparse arrays", () => {
        const arr = [1, 2, 3];
        delete arr[1];

        expect(arr.relocateTo(1, 2)).toBe(null);
        expect(1 in arr).toBe(false);
        expect(arr).toHaveLength(3);
    });

    it.each([-1, 4, 100, -Infinity, Infinity])(
        "should throw for invalid source index %i",
        (index) => {
            const arr = [1, 2, 3];

            expect(() => arr.relocateTo(index, 1)).toThrow(expectParameterError(RangeError));
            expect(arr).toStrictEqual([1, 2, 3]);
        }
    );

    it.each([-1, 3, 4, -Infinity, Infinity])(
        "should handle invalid destination index %i",
        (index) => {
            const arr = [1, 2, 3];

            expect(() => arr.relocateTo(0, index)).toThrow(expectParameterError(RangeError));
            expect(arr).toStrictEqual([1, 2, 3]);
        }
    );
});

describe("Array.replace", () => {
    let arr1 = [1, 2, 3, 100, 5];
    let arr2 = ["A", "B", "C", "Y", "E"];
    let arr3: object[] = [
        { a: 1, b: 2 },
        { y: 100, z: 101 }
    ];

    beforeEach(() => {
        arr1 = [1, 2, 3, 100, 5];
        arr2 = ["A", "B", "C", "Y", "E"];
        arr3 = [
            { a: 1, b: 2 },
            { y: 100, z: 101 }
        ];
    });

    it("should be able to replace the first value that succeed the searcher function", () => {
        const value1 = arr1.replace((v) => v > 5, 4);
        const value2 = arr2.replace((v) => v.includes("Y"), "D");
        const value3 = arr3.replace((v) => "y" in v && "z" in v, { c: 3, d: 4 });

        expect(value1).toBe(100);
        expect(value2).toBe("Y");
        expect(value3).toStrictEqual({ y: 100, z: 101 });

        expect(arr1).toStrictEqual([1, 2, 3, 4, 5]);
        expect(arr2).toStrictEqual(["A", "B", "C", "D", "E"]);
        expect(arr3).toStrictEqual([
            { a: 1, b: 2 },
            { c: 3, d: 4 }
        ]);
    });

    it("should be able to replace based on the index of the item to replace", () => {
        const value1 = arr1.replace(3, 4);
        const value2 = arr2.replace(3, "D");
        const value3 = arr3.replace(1, { c: 3, d: 4 });

        expect(value1).toBe(100);
        expect(value2).toBe("Y");
        expect(value3).toStrictEqual({ y: 100, z: 101 });

        expect(arr1).toStrictEqual([1, 2, 3, 4, 5]);
        expect(arr2).toStrictEqual(["A", "B", "C", "D", "E"]);
        expect(arr3).toStrictEqual([
            { a: 1, b: 2 },
            { c: 3, d: 4 }
        ]);
    });

    it("should return null when the predicate finds no match", () => {
        const arr = [1, 2, 3];

        expect(arr.replace((v) => v > 10, 4)).toBe(null);
        expect(arr).toStrictEqual([1, 2, 3]);
    });

    it("should throw when the index is out of bounds", () => {
        const arr = [1, 2, 3];

        expect(() => arr.replace(3, 4)).toThrow(expectParameterError(RangeError));
        expect(arr).toStrictEqual([1, 2, 3]);
    });

    it("should handle sparse arrays", () => {
        const arr = [1, 2, 3];
        delete arr[1];

        expect(arr.replace(1, 100)).toBe(null);
        expect(1 in arr).toBe(false);
        expect(arr).toHaveLength(3);
    });

    it.each([-1, 4, 100, -Infinity, Infinity])("should handle invalid index %i", (index) => {
        const arr = [1, 2, 3];

        expect(() => arr.replace(index, 4)).toThrow(
            expect.objectContaining({
                name: "ParameterError(RangeError)",
                error: RangeError
            })
        );
        expect(arr).toStrictEqual([1, 2, 3]);
    });
});

describe("Array.sortBy", () => {
    it("should fallback for mixed type arrays", () => {
        const arr = [1, "2", 3];
        const result = [...arr].sortBy("increasing");
        expect(result).toEqual([1, "2", 3]);
    });

    it("should be able to sort numbers my numerical order", () => {
        expect([1, 7, 2, 3, 5, 4, 6].sortBy("increasing")).toStrictEqual([1, 2, 3, 4, 5, 6, 7]);
        expect([1, 7, 2, 3, 5, 4, 6].sortBy("decreasing")).toStrictEqual([7, 6, 5, 4, 3, 2, 1]);
    });

    it("should be able to sort alphabetically", () => {
        expect(["E", "B", "A", "C", "D"].sortBy("alpha")).toStrictEqual(["A", "B", "C", "D", "E"]);
        expect(["E", "B", "A", "C", "D"].sortBy("alpha-reverse")).toStrictEqual([
            "E",
            "D",
            "C",
            "B",
            "A"
        ]);
    });

    it("should be able to sort dates", () => {
        const now = new Date();
        const earlier = new Date(0);
        const later = new Date(Date.now() + 100);
        expect([now, earlier, later].sortBy("earlier")).toStrictEqual([earlier, now, later]);
        expect([now, earlier, later].sortBy("later")).toStrictEqual([later, now, earlier]);
    });

    it("should be able to sort normally still", () => {
        expect(["A", "C", "B", "D", "E"].sort()).toStrictEqual(["A", "B", "C", "D", "E"]);
        expect([1, 4, 5, 3, 2].sort((a, b) => a - b)).toStrictEqual([1, 2, 3, 4, 5]);
    });
});
