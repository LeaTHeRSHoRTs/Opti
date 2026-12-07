describe("_", () => {
    it("should be equivalent to unknown", () => {
        expectTypeOf<_>().toBeUnknown();
    });
});

describe("placeholder<...>", () => {
    it("should be equivalent to any, even with type params", () => {
        expectTypeOf<placeholder>().toBeAny();
        expectTypeOf<placeholder<number>>().toBeAny();
        expectTypeOf<placeholder<number, string>>().toBeAny();
        expectTypeOf<placeholder<number, string, boolean>>().toBeAny();
        expectTypeOf<placeholder<number, string, boolean, unknown[]>>().toBeAny();
    });
});

// oxlint-disable typescript/no-redundant-type-constituents
describe("IsAny<T>", () => {
    it("should be able to identify a type that is any", () => {
        expectTypeOf<IsAny<any>>().toEqualTypeOf<true>();
    });

    it("should return false for any other type", () => {
        expectTypeOf<IsAny<string>>().toEqualTypeOf<false>();
        expectTypeOf<IsAny<number>>().toEqualTypeOf<false>();
        expectTypeOf<IsAny<boolean>>().toEqualTypeOf<false>();
        expectTypeOf<IsAny<unknown>>().toEqualTypeOf<false>();
        expectTypeOf<IsAny<never>>().toEqualTypeOf<false>();
        expectTypeOf<IsAny<null>>().toEqualTypeOf<false>();
        expectTypeOf<IsAny<undefined>>().toEqualTypeOf<false>();
        expectTypeOf<IsAny<object>>().toEqualTypeOf<false>();
        expectTypeOf<IsAny<{}>>().toEqualTypeOf<false>();
        expectTypeOf<IsAny<[]>>().toEqualTypeOf<false>();
        expectTypeOf<IsAny<() => void>>().toEqualTypeOf<false>();
    });

    it("should return true for unions of any", () => {
        expectTypeOf<IsAny<unknown | any>>().toEqualTypeOf<true>();
        expectTypeOf<IsAny<string | any>>().toEqualTypeOf<true>();
        expectTypeOf<IsAny<object | any>>().toEqualTypeOf<true>();
        expectTypeOf<IsAny<unknown[] | any>>().toEqualTypeOf<true>();
        expectTypeOf<IsAny<[] | any>>().toEqualTypeOf<true>();
        expectTypeOf<IsAny<bigint | any>>().toEqualTypeOf<true>();
    });

    it("should return true for type aliases that are any", () => {
        type T1 = any;
        type T2 = any;
        type T3 = any;
    
        expectTypeOf<IsAny<T1>>().toEqualTypeOf<true>();
        expectTypeOf<IsAny<T2>>().toEqualTypeOf<true>();
        expectTypeOf<IsAny<T3>>().toEqualTypeOf<true>();
    });
});
// oxlint-enable typescript/no-redundant-type-constituents

describe("Key", () => {
    it("should just be the keyof any", () => {
        expectTypeOf<Key>().toEqualTypeOf<keyof any>();
    });
});

describe("GlobalThis", () => {
    it("should be the type alias for globalThis", () => {
        expectTypeOf<GlobalThis>().toEqualTypeOf<typeof globalThis>();
    });
});

describe("int", () => {
    it("should be able to be an int, bigint, or union", () => {
        expectTypeOf<int>().toEqualTypeOf<int | bigint>();
        expectTypeOf<number | bigint>().toEqualTypeOf<int>();
    });
});

describe("StringRecord<V>", () => {
    it("should be a record where all the keys are strings", () => {
        expectTypeOf<StringRecord<string>>().toEqualTypeOf<Record<string, string>>();
        expectTypeOf<StringRecord<number>>().toEqualTypeOf<Record<string, number>>();
        expectTypeOf<StringRecord<boolean>>().toEqualTypeOf<Record<string, boolean>>();
    });
});

describe("PartialRecord<K, T>", () => {
    type K = "name" | "age" | "active";
    type T = string | number | boolean;

    it("should allow all keys to be optional", () => {
        expectTypeOf<PartialRecord<K, T>>().toEqualTypeOf<{
            name?: T;
            age?: T;
            active?: T;
        }>();
    });

    it("should restrict keys to K", () => {
        expectTypeOf<PartialRecord<K, T>>().toEqualTypeOf<Partial<Record<K, T>>>();
    });

    it("should preserve the value type T", () => {
        expectTypeOf<PartialRecord<K, T>["name"]>()
            .toEqualTypeOf<T | undefined>();
    });

    it("should preserve the value type T", () => {
        expectTypeOf<PartialRecord<K, T>["name"]>()
            .toEqualTypeOf<T | undefined>();
    });
});

describe("Only<T, U>", () => {
    type User = {
        id: number;
        name: string;
        active: boolean;
        age: number;
        nickname: string | null;
    };

    it("should retain properties matching U", () => {
        expectTypeOf<Only<User, number>>()
            .toEqualTypeOf<Pick<User, "id" | "age">>();
    });

    it("should exclude properties not matching U", () => {
        expectTypeOf<Only<User, string>>()
            .toEqualTypeOf<Pick<User, "name">>();
    });

    it("should exclude properties whose types are unions", () => {
        expectTypeOf<Only<User, string>>()
            .not.toHaveProperty("nickname");
    });

    it("should return an empty object when no properties match", () => {
        // oxlint-disable-next-line typescript/no-generated-empty-object-type
        expectTypeOf<Only<User, Date>>()
            .toEqualTypeOf<{}>();
    });

    it("should preserve the original property modifiers", () => {
        type Data = {
            readonly id: number;
            name?: string;
        };
        expectTypeOf<Only<Data, number>>().toEqualTypeOf<Pick<Data, "id">>();
    });
});

describe("Defined<T>", () => {
    it("should exclude undefined from T", () => {
        expectTypeOf<Defined<string | undefined>>().toEqualTypeOf<string>();
        expectTypeOf<Defined<number | null | undefined>>().toEqualTypeOf<number | null>();
        expectTypeOf<Defined<undefined>>().toEqualTypeOf<never>();
    });

    it("should preserve object types without modifying their properties", () => {
        type T = {
            name: string | undefined;
            age?: number;
        };

        expectTypeOf<Defined<T>>().toEqualTypeOf<T>();
    });
});

describe("Sized", () => {
    it("should accept objects with a size property", () => {
        assertType<Sized>(new Map());
        assertType<Sized>(new Set());
    });

    it("should accept objects with a length property", () => {
        assertType<Sized>([]);
        assertType<Sized>("");
        assertType<Sized>(new Uint8Array());
    });

    it("should accept DOM collections", () => {
        assertType<Sized>(document.querySelectorAll("*"));
        assertType<Sized>(document.getElementsByTagName("*"));
    });
});

describe("Unboxed<T>", () => {
    it("should unbox primitive constructors", () => {
        expectTypeOf<Unboxed<StringConstructor>>().toEqualTypeOf<string>();
        expectTypeOf<Unboxed<NumberConstructor>>().toEqualTypeOf<number>();
        expectTypeOf<Unboxed<BooleanConstructor>>().toEqualTypeOf<boolean>();
        expectTypeOf<Unboxed<SymbolConstructor>>().toEqualTypeOf<symbol>();
    });

    it("should unbox custom constructors", () => {
        class Example {
            value = 10;
        }

        expectTypeOf<Unboxed<typeof Example>>().toEqualTypeOf<Example>();
    });

    it("should recursively unbox tuples", () => {
        type Result = Unboxed<[StringConstructor, NumberConstructor, BooleanConstructor]>;

        expectTypeOf<Result[0]>().toEqualTypeOf<string>();
        expectTypeOf<Result[1]>().toEqualTypeOf<number>();
        expectTypeOf<Result[2]>().toEqualTypeOf<boolean>();
        expectTypeOf<Result["length"]>().toEqualTypeOf<3>();
    });

    it("should recursively unbox nested tuples", () => {
        type Result = Unboxed<[StringConstructor, [NumberConstructor, BooleanConstructor]]>;

        expectTypeOf<Result[0]>().toEqualTypeOf<string>();
        expectTypeOf<Result[1][0]>().toEqualTypeOf<number>();
        expectTypeOf<Result[1][1]>().toEqualTypeOf<boolean>();
        expectTypeOf<Result["length"]>().toEqualTypeOf<2>();
        expectTypeOf<Result[1]['length']>().toEqualTypeOf<2>();
    });

    it("should preserve readonly tuples", () => {
        type Input = readonly [StringConstructor, NumberConstructor];
        type Expected = readonly [string, number];
    
        expectTypeOf<Unboxed<Input>>().toEqualTypeOf<Expected>();
    });

    it("should preserve types that do not require unboxing", () => {
        expectTypeOf<Unboxed<string>>().toEqualTypeOf<string>();
        expectTypeOf<Unboxed<number>>().toEqualTypeOf<number>();
        expectTypeOf<Unboxed<boolean>>().toEqualTypeOf<boolean>();
    });
});

declare const sym: unique symbol;
describe("Widen<T>", () => {
    it("should widen string literals", () => {
        expectTypeOf<Widen<"hello">>().toEqualTypeOf<string>();
    });

    it("should widen number literals", () => {
        expectTypeOf<Widen<42>>().toEqualTypeOf<number>();
    });

    it("should widen boolean literals", () => {
        expectTypeOf<Widen<true>>().toEqualTypeOf<boolean>();
    });

    it("should widen symbol literals", () => {
        expectTypeOf<Widen<typeof sym>>().toEqualTypeOf<symbol>();
    });

    it("should preserve non-primitive types", () => {
        expectTypeOf<Widen<null>>().toEqualTypeOf<null>();
        expectTypeOf<Widen<undefined>>().toEqualTypeOf<undefined>();
        expectTypeOf<Widen<never>>().toEqualTypeOf<never>();
        expectTypeOf<Widen<object>>().toEqualTypeOf<object>();
    });
});

describe("Primitive", () => {
    it("should be assignable to the comparison in the value-level typeof", () => {
        const compare = (value: unknown, primitive: Primitive) =>
            typeof value === primitive;
    
        expect(compare("hello", "string")).toBe(true);
    });
});

describe("TypeOf<T>", () => {
    it("should parse primitive typeof strings", () => {
        expectTypeOf<TypeOf<"string">>().toEqualTypeOf<string>();
        expectTypeOf<TypeOf<"number">>().toEqualTypeOf<number>();
        expectTypeOf<TypeOf<"bigint">>().toEqualTypeOf<bigint>();
        expectTypeOf<TypeOf<"boolean">>().toEqualTypeOf<boolean>();
        expectTypeOf<TypeOf<"symbol">>().toEqualTypeOf<symbol>();
        expectTypeOf<TypeOf<"undefined">>().toEqualTypeOf<undefined>();
        expectTypeOf<TypeOf<"function">>().toEqualTypeOf<Func>();
        expectTypeOf<TypeOf<"object">>().toEqualTypeOf<object | null>();
    });

    it("should return never for invalid strings", () => {
        expectTypeOf<TypeOf<"invalid">>().toBeNever();
        expectTypeOf<TypeOf<"">>().toBeNever();
    });

    it("should distribute over unions", () => {
        expectTypeOf<TypeOf<"string" | "number">>()
            .toEqualTypeOf<string | number>();
    });
});

describe("Empty<T>", () => {
    it("should produce empty strings", () => {
        expectTypeOf<Empty<string>>().toEqualTypeOf<"">();
        expectTypeOf<Empty<"hello">>().toEqualTypeOf<never>();
    });

    it("should produce zero", () => {
        expectTypeOf<Empty<number>>().toEqualTypeOf<0>();
        expectTypeOf<Empty<42>>().toEqualTypeOf<never>();
    });

    it("should produce false", () => {
        expectTypeOf<Empty<boolean>>().toEqualTypeOf<false>();
        expectTypeOf<Empty<true>>().toEqualTypeOf<never>();
    });

    it("should preserve null and undefined", () => {
        expectTypeOf<Empty<null>>().toEqualTypeOf<null>();
        expectTypeOf<Empty<undefined>>().toEqualTypeOf<undefined>();
    });

    it("should produce empty arrays", () => {
        expectTypeOf<Empty<string[]>>().toEqualTypeOf<string[] & { length: 0 }>();
        expectTypeOf<Empty<readonly number[]>>()
            .toEqualTypeOf<readonly number[] & { length: 0 }>();
    });

    it("should produce empty maps", () => {
        expectTypeOf<Empty<Map<string, number>>>()
            .toEqualTypeOf<Map<string, number> & Map<string, never>>();
    });

    it("should produce empty sets", () => {
        expectTypeOf<Empty<Set<string>>>()
            .toEqualTypeOf<Set<string> & Set<never>>();
    });

    it("should produce empty records", () => {
        type Input = { name: string, age: number };

        expectTypeOf<Empty<Input>>()
            .toEqualTypeOf<Input & Record<never, never>>();
    });
});