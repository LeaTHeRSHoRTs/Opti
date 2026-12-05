import 'opti';

describe("assert", () => {
    it("should throw if the condition is false", () => {
        expect(() => {
            const myString: string = "Hello";
            const yourString: string = "Goodbye";
            assert(myString === yourString);
        }).toThrow(AssertionError);
    });

    it("should not throw if the condition is true", () => {
        expect(() => {
            const myString: string = "Hello";
            const yourString: string = "Hello";
            assert(myString === yourString);
        }).not.toThrow(AssertionError);
    });
});

describe('f', () => {
    it("should immediately invoke a function", () => {
        let called = false;
        f(() => { called = true; });
        (() => { })();

        expect(called).toBeTruthy();
    });

    it("should be able to return a value", () => {
        expect(f(() => "Returned")).toBe("Returned");
    });
});

describe("sleep", () => {
    beforeAll(() => {
        vi.useFakeTimers();
        vi.spyOn(globalThis, 'setTimeout');
    });

    afterAll(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it("should wait the specified number of milliseconds before executing", async () => {
        const promise = sleep(5000);

        // Immediately check setTimeout call
        expect(setTimeout).toHaveBeenCalledTimes(1);
        expect(setTimeout).toHaveBeenLastCalledWith(expect.any(Function), 5000);

        // Advance all timers, resolving the promise
        vi.runAllTimers();

        await expect(promise).resolves.toBeUndefined();
    });

    it("should run code afterwards at the set time", async () => {
        const callback = vi.fn<() => void>();

        expect(callback).not.toHaveBeenCalled();
        const promise = sleep(5000);

        vi.runAllTimers();

        await promise; // ensures microtasks resolve

        callback();

        expect(callback).toHaveBeenCalledTimes(1);
    });

    it("should throw immediately if the sleep length is 0 or lower", async () => {
        expect(() => sleep(0)).toThrow(new RangeError("Invalid timeout value (must be greater than 0)"));
        expect(() => sleep(-10)).toThrow(new RangeError("Invalid timeout value (must be greater than 0)"));
    });
});

describe("isEmpty", () => {
    it("should correctly evaluate empty values", () => {
        const emptyValues = [
            "", 
            NaN, 
            0, 
            null, 
            undefined, 
            false, 
            [], 
            {},
            new Map(),
            new Set()
        ];
        for (const val of emptyValues) {
            expect(isEmpty(val)).toBe(true);
        }
    });

    it("should correctly evaluate non-empty values", () => {
        const nonEmptyValues = [
            "Hello",
            [1, 2],
            { key: "value" },
            true,
            Infinity,
            -Infinity,
            1,
            () => { },
            Symbol('x'),
            new Date(),
            new Map([["key", "value"]]),
            new Set(["one", "two"])
        ];
        for (const val of nonEmptyValues) {
            expect(isEmpty(val)).toBe(false);
        }
    });
});

describe("Opti", () => {
    it("should exist", () => {
        expect(Opti).toBeDefined();
    });

    it("should have a version function that has version details (that are the right version)", () => {
        // oxlint-disable-next-line typescript/unbound-method
        expect(Opti.version).toBeDefined();

        const version = Opti.version();

        expect(version).toBeDefined();
        expect(version.major).toBe(1);
        expect(version.minor).toBe(0);
        expect(version.patch).toBe(0);
        expect(version.toString()).toBe("1.0.0");
    });
});

describe("Enum", () => {
    it("should create properties", () => {
        const myEnum = Enum('A', 'B', 'C');

        expect(typeof myEnum.A).toBe("symbol");
        expect(typeof myEnum.B).toBe("symbol");
        expect(typeof myEnum.C).toBe("symbol");
    });

    it("should make properties that are unique and not comparable", () => {
        const MyEnum = Enum('A', 'B', 'C', 'D');

        // Check that every other property is not equal to others
        expect(MyEnum.A === MyEnum.B).toBeFalsy();
        expect(MyEnum.C === MyEnum.D).toBeFalsy();
        expect(MyEnum.A === MyEnum.C).toBeFalsy();
        expect(MyEnum.B === MyEnum.D).toBeFalsy();
        expect(MyEnum.A === Symbol("A")).toBeFalsy();
        expect(MyEnum.B === Symbol("B")).toBeFalsy();
        expect(MyEnum.C === Symbol("C")).toBeFalsy();
        expect(MyEnum.D === Symbol("D")).toBeFalsy();

        // Check that each property is equivalent
        expect(MyEnum.A === MyEnum.A).toBeTruthy();
        expect(MyEnum.B === MyEnum.B).toBeTruthy();
        expect(MyEnum.C === MyEnum.C).toBeTruthy();
        expect(MyEnum.D === MyEnum.D).toBeTruthy();
    
        let error: Error | null = null;
        try {
            Enum('A', 'A', 'B', 'Q', 'Q');
            expect.fail("Enum did not throw for duplicate properties");
        } catch (e) {
            if (e instanceof Error) {
                error = e;
            }
        }

        expect(error).toBeDefined();
        expect(error).toBeInstanceOf(SyntaxError);
        expect(error?.message).toBe("Enum members may only be unique");
    });

    it("should throw when the wrong characters are added", () => {
        let error: Error | null = null;

        try {
            Enum("A_", "$B", "{}");
            expect.fail("Enum did not throw for invalid characters");
        } catch (e) {
            if (e instanceof Error) {
                error = e;
            }
        }

        expect(error).toBeDefined();
        expect(error).toBeInstanceOf(SyntaxError);
        expect(error?.message).toBe("Enum values must be defined and may only be the characters A-Z, a-z, 0-9, _ and $");
    });

    it("should be iterable", () => {
        expect([...Enum('A', 'B', 'C', 'D')]).toEqual(['A', 'B', 'C', 'D']);

        const iterator = Enum('A', 'B', 'C', 'D')[Symbol.iterator]();
        expect(iterator.next()).toEqual({ value: 'A', done: false });
        expect(iterator.next()).toEqual({ value: 'B', done: false });
        expect(iterator.next()).toEqual({ value: 'C', done: false });
        expect(iterator.next()).toEqual({ value: 'D', done: false });
        expect(iterator.next()).toEqual({ value: undefined, done: true });
    });
});

describe("Tuple", () => {
    const tuple = Tuple('A', 'B', 'C');

    it("should create a correct tuple", () => {
        expectTypeOf<typeof tuple>().toEqualTypeOf<[string, string, string]>();
        // oxlint-disable-next-line vitest/valid-expect no-unused-expressions
        expectTypeOf<typeof tuple>().not.toBeArray;
        expect(tuple).toEqual(['A', 'B', 'C']);
    });

    it("should be able to access the values inside the tuple", () => {
        expect(tuple[0]).toBe('A');
        expect(tuple[1]).toBe('B');
        expect(tuple[2]).toBe('C');
    });
});

describe("Future", () => {
    it("should just be a promise in disguise", () => {
        expect(new Future(() => {})).toBeInstanceOf(Promise);
    });
});