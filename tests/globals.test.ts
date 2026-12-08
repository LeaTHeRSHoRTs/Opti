import "opti";
import { expectParameterError } from "./helpers";

describe("fe", () => {
    it("should immediately invoke a function", () => {
        let called = false;
        fe(() => {
            called = true;
        });
        (() => {})();

        expect(called).toBeTruthy();
    });

    it("should be able to return a value", () => {
        expect(fe(() => "Returned")).toBe("Returned");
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
        const myEnum = Enum("A", "B", "C");

        expect(typeof myEnum.A).toBe("symbol");
        expect(typeof myEnum.B).toBe("symbol");
        expect(typeof myEnum.C).toBe("symbol");
    });

    it("should make properties that are unique and not comparable", () => {
        const MyEnum = Enum("A", "B", "C", "D");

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
            Enum("A", "A", "B", "Q", "Q");
            expect.fail("Enum did not throw for duplicate properties");
        } catch (e) {
            if (e instanceof Error) {
                error = e;
            }
        }

        expect(error).toBeDefined();
        expect(error).toEqual(expectParameterError(SyntaxError));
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
        expect(error).toEqual(expectParameterError(SyntaxError));
        expect(error?.message).toBe(
            "Enum values must be defined and may only be the characters A-Z, a-z, 0-9, _ and $"
        );
    });

    it("should be iterable", () => {
        expect([...Enum("A", "B", "C", "D")]).toEqual(["A", "B", "C", "D"]);

        const iterator = Enum("A", "B", "C", "D")[Symbol.iterator]();
        expect(iterator.next()).toEqual({ value: "A", done: false });
        expect(iterator.next()).toEqual({ value: "B", done: false });
        expect(iterator.next()).toEqual({ value: "C", done: false });
        expect(iterator.next()).toEqual({ value: "D", done: false });
        expect(iterator.next()).toEqual({ value: undefined, done: true });
    });
});

describe("Tuple", () => {
    const tuple = Tuple("A", "B", "C");

    it("should create a correct tuple", () => {
        expectTypeOf<typeof tuple>().toEqualTypeOf<[string, string, string]>();
        // oxlint-disable-next-line vitest/valid-expect no-unused-expressions
        expectTypeOf<typeof tuple>().not.toBeArray;
        expect(tuple).toEqual(["A", "B", "C"]);
    });

    it("should be able to access the values inside the tuple", () => {
        expect(tuple[0]).toBe("A");
        expect(tuple[1]).toBe("B");
        expect(tuple[2]).toBe("C");
    });
});

describe("Future", () => {
    it("should just be a promise in disguise", () => {
        expect(new Future(() => {})).toBeInstanceOf(Promise);
    });
});
