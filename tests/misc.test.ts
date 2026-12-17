import "opti";

/* Date */

describe("Date.$at(+yr-, +mth-, +day-, +h-, +m-, +s-, +ms-): number", () => {
    it("should return a number that is the same as the milliseconds since `DateOrigin`", () => {
        const dayAt = Date.$at(1972, 8, 19, 7, 6, 27, 0);
        const dayAtOrigin = new Date(1972, 8, 19, 7, 6, 27, 0).getTime();

        expect(dayAt).toBe(dayAtOrigin);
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
});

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

    it("should stall if the time hasn't elapsed", () => {
        const fn = vi.fn<() => void>();
        const throttled = Function.$throttle(fn, 1000);

        throttled();
        throttled();
        throttled();

        expect(fn).toHaveBeenCalledTimes(1);
    });
});

describe("Function.$debounce<T, A : _[], R>(Func<T, A, R>, +ms-): Func<T, A, Future<R>>", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("should execute the function after the delay", () => {
        const fn = vi.fn<() => void>();
        const debounced = Function.$debounce(fn, 1000);

        void debounced(); // call once

        expect(fn).not.toHaveBeenCalled(); // not immediately

        vi.advanceTimersByTime(1000); // move time forward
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

    it("should allow new calls after previous delay", () => {
        const fn = vi.fn<() => void>();
        const debounced = Function.$debounce(fn, 1000);

        void debounced();
        vi.advanceTimersByTime(1000); // first execution

        void debounced();
        vi.advanceTimersByTime(1000); // second execution

        expect(fn).toHaveBeenCalledTimes(2);
    });
});
