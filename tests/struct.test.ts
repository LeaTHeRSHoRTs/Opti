import "opti";

describe("Struct[props]", () => {
    it("should expose all basic types", () => {
        expect(Struct.String).toBeDefined();
        expect(Struct.Number).toBeDefined();
        expect(Struct.BigInt).toBeDefined();
        expect(Struct.Boolean).toBeDefined();
        expect(Struct.Symbol).toBeDefined();
        expect(Struct.Object).toBeDefined();
        expect(Struct.Function).toBeDefined();
        expect(Struct.Array).toBeDefined();
        expect(Struct.Null).toBeDefined();
        expect(Struct.Undefined).toBeDefined();
        expect(Struct.Unknown).toBeDefined();
    });
});

describe("Struct.equals<T : Struct>(Struct, T): param is T", () => {
    it("should identify identical primitive structures", () => {
        expect(Struct.equals(Struct.String, Struct.String)).toBe(true);
        expect(Struct.equals(Struct.Number, Struct.Number)).toBe(true);
        expect(Struct.equals(Struct.Boolean, Struct.Boolean)).toBe(true);
    });

    it("should reject different primitive structures", () => {
        expect(Struct.equals(Struct.String, Struct.Number)).toBe(false);
        expect(Struct.equals(Struct.Boolean, Struct.BigInt)).toBe(false);
    });

    it("should compare array structures", async () => {
        expect(Struct.equals(Struct.array(Struct.String), Struct.array(Struct.String))).toBe(true);

        expect(Struct.equals(Struct.array(Struct.String), Struct.array(Struct.Number))).toBe(false);
    });

    it("should compare object structures", () => {
        const first = Struct.object({
            name: Struct.String,
            age: Struct.Number
        });

        const second = Struct.object({
            name: Struct.String,
            age: Struct.Number
        });

        const different = Struct.object({
            name: Struct.String,
            age: Struct.String
        });

        expect(Struct.equals(first, second)).toBe(true);
        expect(Struct.equals(first, different)).toBe(false);
    });

    it("should compare union structures regardless of order", () => {
        expect(Struct.equals(Struct.array(Struct.String, Struct.Number), Struct.array(Struct.Number, Struct.String))).toBe(true);
    });
});

describe("Struct.matches<T>(*value*, Struct<T>): value is Struct.Unwrap<T>", () => {
    const str = "string";
    const num = 1;
    const bool = true;
    const sym = Symbol("x");
    const strArr = ["a", "b", "c"];
    const numArr = [1, 2, 3];
    const boolArr = [true, false];
    const obj = { name: "John", age: 22 };
    const complex = {
        name: "John",
        age: 22,
        friends: ["Ann", "Mary", "Steve"],
        house: {
            address: { no: 22, street: "Doe Street", suburb: "Manchester" },
            rooms: 8,
            heating: true
        },
        canDrive: false
    };

    const eachSimple = [str, num, bool, sym, null, undefined];
    const eachObj = [obj, complex];
    const eachArr = [strArr, numArr, boolArr];

    it.each([...eachSimple, ...eachArr, ...eachObj])("should always match $1 when the Struct is Unknown", () => {
        expect(Struct.matches(1, Struct.Unknown)).toBe(true);
    });

    it("should return true for basic structs who match the value", () => {
        expect(Struct.matches(str, Struct.String)).toBe(true);
        expect(Struct.matches(num, Struct.Number)).toBe(true);
        expect(Struct.matches(bool, Struct.Boolean)).toBe(true);
        expect(Struct.matches(sym, Struct.Symbol)).toBe(true);
        expect(Struct.matches(null, Struct.Null)).toBe(true);
        expect(Struct.matches(undefined, Struct.Undefined)).toBe(true);
    });

    it("should reject mismatched basic types", () => {
        expect(Struct.matches(str, Struct.Number)).toBe(false);
        expect(Struct.matches(num, Struct.String)).toBe(false);
        expect(Struct.matches(bool, Struct.BigInt)).toBe(false);
        expect(Struct.matches(null, Struct.Object)).toBe(false);
        expect(Struct.matches(undefined, Struct.Null)).toBe(false);
    });

    it("should match objects", () => {
        expect(Struct.matches(obj, Struct.Object)).toBe(true);
        expect(Struct.matches(complex, Struct.Object)).toBe(true);
    });

    it("should match arrays", () => {
        expect(Struct.matches(strArr, Struct.Array)).toBe(true);
        expect(Struct.matches(numArr, Struct.Array)).toBe(true);
        expect(Struct.matches(boolArr, Struct.Array)).toBe(true);
    });

    it("should reject arrays as objects", () => {
        expect(Struct.matches(strArr, Struct.Object)).toBe(false);
    });

    it("should match object structures", () => {
        const Person = Struct.object({
            name: Struct.String,
            age: Struct.Number
        });

        expect(Struct.matches(obj, Person)).toBe(true);
        expect(Struct.matches({ name: "John", age: "22" }, Person)).toBe(false);
        expect(Struct.matches({ name: "John" }, Person)).toBe(false);
    });

    it("should match array structures", () => {
        const Strings = Struct.array(Struct.String);

        expect(Struct.matches(strArr, Strings)).toBe(true);
        expect(Struct.matches(numArr, Strings)).toBe(false);
        expect(Struct.matches([], Strings)).toBe(true);
    });

    it("should match union array structures", () => {
        const Values = Struct.array(Struct.String, Struct.Number);

        expect(Struct.matches(["hello", 42], Values)).toBe(true);
        expect(Struct.matches([42, "hello"], Values)).toBe(true);
        expect(Struct.matches([true], Values)).toBe(false);
    });

    it("should match nested object structures", () => {
        const Complex = Struct.object({
            name: Struct.String,
            age: Struct.Number,
            friends: Struct.array(Struct.String),
            house: Struct.object({
                address: Struct.object({
                    no: Struct.Number,
                    street: Struct.String,
                    suburb: Struct.String
                }),
                rooms: Struct.Number,
                heating: Struct.Boolean
            }),
            canDrive: Struct.Boolean
        });

        expect(Struct.matches(complex, Complex)).toBe(true);
    });
});

describe("Struct.union<const T : #[Struct, Struct, ...Struct]>(...T): Struct<T[number]>", () => {
    it("should make unions that are assignable to two or more different types", () => {
        const union1 = Struct.union(Struct.String, Struct.Number);
        const union2 = Struct.union(Struct.Array, Struct.Null, Struct.Boolean);
        const union3 = Struct.union(Struct.BigInt, Struct.Number, Struct.Undefined);

        expect(Struct.matches("hello", union1)).toBe(true);
        expect(Struct.matches(42, union1)).toBe(true);
        expect(Struct.matches(true, union1)).toBe(false);

        expect(Struct.matches([], union2)).toBe(true);
        expect(Struct.matches(null, union2)).toBe(true);
        expect(Struct.matches(false, union2)).toBe(true);
        expect(Struct.matches({}, union2)).toBe(false);

        expect(Struct.matches(42n, union3)).toBe(true);
        expect(Struct.matches(42, union3)).toBe(true);
        expect(Struct.matches(undefined, union3)).toBe(true);
        expect(Struct.matches("hello", union3)).toBe(false);
    });

    it("should be able to make unions of complex types", () => {
        const person = Struct.object({
            name: Struct.String,
            age: Struct.Number
        });

        const values = Struct.array(Struct.Number);

        const union1 = Struct.union(person, values);
        const union2 = Struct.union(
            Struct.object({ enabled: Struct.Boolean }),
            Struct.array(Struct.String),
            Struct.Null
        );

        // Object | Array
        expect(Struct.matches({ name: "Alex", age: 20 }, union1)).toBe(true);
        expect(Struct.matches([1, 2, 3], union1)).toBe(true);
        expect(Struct.matches({ name: "Alex", age: "20" }, union1)).toBe(false);
        expect(Struct.matches("hello", union1)).toBe(false);

        // Object | Array | Null
        expect(Struct.matches({ enabled: true }, union2)).toBe(true);
        expect(Struct.matches(["hello", "world"], union2)).toBe(true);
        expect(Struct.matches(null, union2)).toBe(true);
        expect(Struct.matches({ enabled: "yes" }, union2)).toBe(false);
        expect(Struct.matches([1, 2, 3], union2)).toBe(false);
        expect(Struct.matches(undefined, union2)).toBe(false);

    });
});

describe(`Struct.<T>.toString(): string`, () => {
    it("should return a string representation of primitive types like TypeScript types", () => {
        expect(Struct.String.toString()).toBe("string");
        expect(Struct.Number.toString()).toBe("number");
        expect(Struct.Boolean.toString()).toBe("boolean");
        expect(Struct.Array.toString()).toBe("any[]");
        expect(Struct.BigInt.toString()).toBe("bigint");
        expect(Struct.Null.toString()).toBe("null");
        expect(Struct.Undefined.toString()).toBe("undefined");
    });

    it("should represent array structures", () => {
        expect(Struct.array(Struct.String).toString()).toBe("string[]");
        expect(Struct.array(Struct.Number).toString()).toBe("number[]");
    });

    it("should represent union structures", () => {
        expect(Struct.union(Struct.String, Struct.Number).toString()).toBe("(number | string)");
        expect(Struct.union(Struct.Boolean, Struct.Null).toString()).toBe("(boolean | null)");
    });

    it("should represent object structures", () => {
        const Person = Struct.object({
            name: Struct.String,
            age: Struct.Number
        });

        expect(Person.toString()).toBe(`{ "age": number, "name": string }`);
    });

    it("should represent nested structures", () => {
        const Person = Struct.object({
            name: Struct.String,
            friends: Struct.array(Struct.String),
            age: Struct.Number
        });

        expect(Person.toString()).toBe(`{ "name": string, "friends": string[], "age": number }`);
    });
});