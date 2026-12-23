import "opti";
import { parameterError } from "../helpers";

/* Function */

describe("Function.$memo<T : Func>(T): T", () => {
    it("should call the original function again if arguments change", () => {
        let callTimes = 0;
        const func = (a: number, b: number) => a + b + callTimes++;

        const newFn = vi.fn<(a: number, b: number) => number>(Function.$memo(func));
        newFn(2, 3);

        expect(newFn(4, 5)).toBe(10);

        expect(newFn).toHaveBeenCalledTimes(2);
        expect(newFn(4, 5)).toBe(10);
        expect(newFn(2, 3)).toBe(5);
    });
});

describe("Function.$throttle<T, A : _[], R>(Func<T, A, R>, +ms-): Func<T, A, R | null>", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("should execute immediately on the first call", () => {
        const fn = vi.fn<() => void>();
        const throttled = Function.$throttle(fn, 1000);

        throttled();

        expect(fn).toHaveBeenCalledTimes(1);
    });

    it("should stall if the time hasn't elapsed", () => {
        const fn = vi.fn<() => void>();
        const throttled = Function.$throttle(fn, 1000);

        throttled();
        throttled();
        throttled();

        expect(fn).toHaveBeenCalledTimes(1);
    });

    it("should return null when stalled", () => {
        const fn = vi.fn<() => string>(() => "result");
        const throttled = Function.$throttle(fn, 1000);

        throttled();

        expect(throttled()).toBeNull();
    });

    it("should preserve the original return value", () => {
        const fn = vi.fn<() => string>(() => "result");
        const throttled = Function.$throttle(fn, 1000);

        expect(throttled()).toBe("result");
    });

    it("should execute the latest call after the timeout", () => {
        const fn = vi.fn<(value: string) => void>();
        const throttled = Function.$throttle(fn, 1000);

        throttled("first");
        throttled("second");
        throttled("third");

        vi.advanceTimersByTime(1000);

        expect(fn).toHaveBeenCalledTimes(2);
        expect(fn).toHaveBeenLastCalledWith("third");
    });

    it("should not execute trailing calls before the timeout", () => {
        const fn = vi.fn<() => void>();
        const throttled = Function.$throttle(fn, 1000);

        throttled();
        throttled();

        vi.advanceTimersByTime(999);

        expect(fn).toHaveBeenCalledTimes(1);
    });

    it("should not execute an unnecessary trailing call", () => {
        const fn = vi.fn<() => void>();
        const throttled = Function.$throttle(fn, 1000);

        throttled();

        vi.advanceTimersByTime(1000);

        expect(fn).toHaveBeenCalledTimes(1);
    });

    it("should restart the timer after a trailing call", () => {
        const fn = vi.fn<(value: string) => void>();
        const throttled = Function.$throttle(fn, 1000);

        throttled("first");
        vi.advanceTimersByTime(500);

        throttled("second");

        vi.advanceTimersByTime(500);

        expect(fn).toHaveBeenCalledTimes(2);

        throttled("third");

        vi.advanceTimersByTime(999);

        expect(fn).toHaveBeenCalledTimes(2);

        vi.advanceTimersByTime(1);

        expect(fn).toHaveBeenCalledTimes(3);
        expect(fn).toHaveBeenLastCalledWith("third");
    });

    it("should preserve the latest this context", () => {
        const fn = vi.fn<(this: { id: number }) => number>(function (this: { id: number }) {
            return this.id;
        });

        const throttled = Function.$throttle(fn, 1000);

        const first = { id: 1 };
        const second = { id: 2 };

        throttled.call(first);
        throttled.call(second);

        vi.advanceTimersByTime(1000);

        expect(fn).toHaveBeenLastCalledWith();
        expect(fn.mock.instances[1]).toBe(second);
    });

    it("should handle empty argument arrays", () => {
        const fn = vi.fn<() => void>();
        const throttled = Function.$throttle(fn, 1000);

        throttled();
        throttled();

        vi.advanceTimersByTime(1000);

        expect(fn).toHaveBeenCalledTimes(2);
    });
});

describe("Function.$debounce<T, A : _[], R>(Func<T, A, R>, +ms-): Func<T, A, Future<R>>", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("should execute the function after the delay", async () => {
        const fn = vi.fn<() => void>();
        const debounced = Function.$debounce(fn, 1000);

        void debounced(); // call once

        expect(fn).not.toHaveBeenCalled(); // not immediately

        await vi.advanceTimersByTimeAsync(1000); // move time forward
        expect(fn).toHaveBeenCalledTimes(1);
    });

    it("should only execute once after multiple rapid calls", async () => {
        const fn = vi.fn<() => void>();
        const debounced = Function.$debounce(fn, 1000);

        const p1 = debounced();
        const p2 = debounced();
        const p3 = debounced();

        await vi.advanceTimersByTimeAsync(1000);

        await expect(p1).resolves.toBeUndefined();
        await expect(p2).resolves.toBeUndefined();
        await expect(p3).resolves.toBeUndefined();

        expect(fn).toHaveBeenCalledTimes(1);
    }, 10_000);

    it("should allow new calls after previous delay", async () => {
        const fn = vi.fn<() => void>();
        const debounced = Function.$debounce(fn, 1000);

        void debounced();
        await vi.advanceTimersByTimeAsync(1000); // first execution

        void debounced();
        await vi.advanceTimersByTimeAsync(1000); // second execution

        expect(fn).toHaveBeenCalledTimes(2);
    });

    it("should reset the delay after each call", async () => {
        const fn = vi.fn<() => void>();
        const debounced = Function.$debounce(fn, 1000);
    
        void debounced();
        await vi.advanceTimersByTimeAsync(500);
    
        void debounced();
        await vi.advanceTimersByTimeAsync(500);
    
        expect(fn).not.toHaveBeenCalled();
    
        await vi.advanceTimersByTimeAsync(500);
        expect(fn).toHaveBeenCalledTimes(1);
    });

    it("should reject if the function throws", async () => {
        const error = new Error("Test error");
        const fn = vi.fn<() => void>(() => {
            throw error;
        });
    
        const debounced = Function.$debounce(fn, 1000);
        const result = debounced();
    
        await vi.advanceTimersByTimeAsync(1000);
    
        await expect(result).rejects.toBe(error);
    });
});

/* Date */

describe("Date.$at(+yr-, +mth-, +day-, +h-, +m-, +s-, +ms-): number", () => {
    it("should return a number that is the same as the milliseconds since `DateOrigin`", () => {
        const dayAt = Date.$at(1972, 8, 19, 7, 6, 27, 0);
        const dayAtOrigin = new Date(1972, 8, 19, 7, 6, 27, 0).getTime();

        expect(dayAt).toBe(dayAtOrigin);
    });
});

/* Object */

describe(`Object.$clone.{
    1<T>(T, !deep?): T;
    2(symbol, !deep?)!
}`, () => {
    it("should make a clone of primitive objects", () => {
        expect(Object.$clone(42)).toBe(42);
        expect(Object.$clone("hello")).toBe("hello");
        expect(Object.$clone(null)).toBe(null);
        expect(Object.$clone(undefined)).toBe(undefined);
    });

    it("clones plain objects deeply", () => {
        const original = { a: 1, b: { c: 2 } };
        const copied = Object.$clone(original);

        expect(copied).toEqual(original);
        expect(copied).not.toBe(original);
        expect(copied.b).not.toBe(original.b);

        copied.b.c = 3;
        expect(original.b.c).toBe(2);
    });
        
    it("should clone objects shallowly", () => {
        const original = { a: 1, b: { c: 2 } };
        const copied = Object.$clone(original, false);
        
        expect(copied).toEqual(original);
        expect(copied).not.toBe(original);
        expect(copied.b).toBe(original.b);
        
        copied.b.c = 3;
        expect(original.b.c).toBe(3);
    });

    it("clones arrays deeply", () => {
        const arr = [1, 2, [3, 4]];
        const copied = Object.$clone(arr);

        expect(copied).toEqual(arr);
        expect(copied).not.toBe(arr);
    });

    it("should shallow clone arrays", () => {
        const object: [[number, number], { value: number }, ...(number[] | { value: number })[]] = [[1, 2], { value: 3 }];
        const clone = Object.$clone(object, false);
        
        expect(clone).not.toBe(object);
        
        // Outer array is independent
        clone.push([4]);
        expect(object).toHaveLength(2);
        
        // Nested arrays are shared
        clone[0]?.push(3);
        expect(object[0]).toEqual([1, 2, 3]);
        
        // Nested objects are shared
        clone[1].value = 4;
        expect(object[1]?.value).toBe(4);
    });

    it("preserves prototype chain", () => {
        class Custom {
            x = 123;
            method() {
                return this.x;
            }
        }

        const instance = new Custom();
        const copied = Object.$clone(instance);

        expect(copied).not.toBe(instance);
        expect(copied).toBeInstanceOf(Custom);
        expect(copied.method()).toBe(123);
    });

    it("should throw when it tries to clone symbols", () => {
        expect(() => Object.$clone(Symbol("Hello"))).toThrow(CloneError);
    });

    it("should be able to make shallow copies", () => {
        const obj = new (class Example {
            run() {}
        })();
        const arr = [3, 2, 1];

        expect(Object.$clone(obj)).toEqual(obj);
        expect(Object.$clone(arr)).toEqual(arr);
    });

    it("should clone dates, sets and maps correctly", () => {
        const date = new Date(2024, 6, 22);
        const set = new Set([1, 2, 3, 4, 5]);
        const map = new Map([["x", 4], ["y", 2], ["z", 0]]);
    
        const copiedDate = Object.$clone(date, false);
        const copiedSet = Object.$clone(set, false);
        const copiedMap = Object.$clone(map, false);
    
        // Dates
        expect(copiedDate).toEqual(date);
        expect(copiedDate).not.toBe(date);
    
        copiedDate.setFullYear(2025);
        expect(date.getFullYear()).toBe(2024);
    
        // Sets
        expect(copiedSet).toEqual(set);
        expect(copiedSet).not.toBe(set);
    
        copiedSet.add(6);
        expect(set.has(6)).toBe(false);
    
        // Maps
        expect(copiedMap).toEqual(map);
        expect(copiedMap).not.toBe(map);
    
        copiedMap.set("x", 10);
        expect(map.get("x")).toBe(4);
    });

    it("should deeply clone dates, sets and maps correctly", () => {
        const date = new Date(2024, 6, 22);
        const set = new Set([1, 2, 3, 4, 5]);
        const map = new Map([["x", 4], ["y", 2], ["z", 0]]);
    
        const copiedDate = Object.$clone(date);
        const copiedSet = Object.$clone(set);
        const copiedMap = Object.$clone(map);
    
        // Dates
        expect(copiedDate).toEqual(date);
        expect(copiedDate).not.toBe(date);
    
        copiedDate.setFullYear(2025);
        expect(date.getFullYear()).toBe(2024);
    
        // Sets
        expect(copiedSet).toEqual(set);
        expect(copiedSet).not.toBe(set);
    
        copiedSet.add(6);
        expect(set.has(6)).toBe(false);
    
        // Maps
        expect(copiedMap).toEqual(map);
        expect(copiedMap).not.toBe(map);
    
        copiedMap.set("x", 10);
        expect(map.get("x")).toBe(4);
    });
});

describe("Object.$forEach<T : object>(T, iter(keyof T, T[keyof T]););", () => {
    it("should iterate over a primitive object's values", () => {
        const obj = {
            a: 12,
            b: "forty-two",
            c: false
        };

        let ai = false,
            bi = false,
            ci = false;

        Object.$forEach(obj, (key, value) => {
            if (key === "a" && typeof value === "number") {
                ai = true;
            }
            if (key === "b" && typeof value === "string") {
                bi = true;
            }
            if (key === "c" && typeof value === "boolean") {
                ci = true;
            }
        });

        expect(ai).toBeTruthy();
        expect(bi).toBeTruthy();
        expect(ci).toBeTruthy();
    });
});


/* Math */

describe(`Math.$randomRange.{
    1(+max-): number;
    2(+min-, +max-): number;
}`, () => {
    it("should return a random number from 5 to 10", () => {
        for (let i = 0; i < 100; i++) {
            const result = Math.$randomRange(5, 15);
            expect(result).toBeGreaterThanOrEqual(5);
            expect(result).toBeLessThanOrEqual(15);
        }
    });

    it("should return a random number from 0 to 10", () => {
        for (let i = 0; i < 100; i++) {
            const result = Math.$randomRange(15);
            expect(result).toBeGreaterThanOrEqual(0);
            expect(result).toBeLessThanOrEqual(15);
        }
    });
});

describe(`Math.$randomIntRange.{
    1(+max-): number;
    2(+min-, +max-): number;
}`, () => {
    it("should return a random whole number from 5 to 10", () => {
        for (let i = 0; i < 100; i++) {
            const result = Math.$randomIntRange(5, 15);
            expect(result).toEqual(Math.round(result));
            expect(result).toBeGreaterThanOrEqual(5);
            expect(result).toBeLessThanOrEqual(15);
        }
    });

    it("should return a random whole number from 0 to 10", () => {
        for (let i = 0; i < 100; i++) {
            const result = Math.$randomIntRange(15);
            expect(result).toEqual(Math.round(result));
            expect(result).toBeGreaterThanOrEqual(0);
            expect(result).toBeLessThanOrEqual(15);
        }
    });

    it("should not allow floating point numbers", () => {
        expect(() => Math.$randomIntRange(1.1)).toThrow(parameterError(FloatingPointError));
        expect(() => Math.$randomIntRange(1, 2.3)).toThrow(parameterError(FloatingPointError));
        expect(() => Math.$randomIntRange(1.1, 5)).toThrow(parameterError(FloatingPointError));
        expect(() => Math.$randomIntRange(0, 3.5)).toThrow(parameterError(FloatingPointError));
    });
});
