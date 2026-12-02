import 'opti';

describe("Basic Types", () => {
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

describe("equals", () => {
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
        expect(
            Struct.equals(
                Struct.array(Struct.String),
                Struct.array(Struct.String)
            )
        ).toBe(true);


        expect(
            Struct.equals(
                Struct.array(Struct.String),
                Struct.array(Struct.Number)
            )
        ).toBe(false);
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
        expect(
            Struct.equals(
                Struct.array(Struct.String, Struct.Number),
                Struct.array(Struct.Number, Struct.String)
            )
        ).toBe(true);
    });
});

describe("matches", () => {
    const str = "string";
    const num = 1;
    const bool = true;
    const sym = Symbol("x");
    const strArr = ['a', 'b', 'c'];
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