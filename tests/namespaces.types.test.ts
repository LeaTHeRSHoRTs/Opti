/* Class */
class TestClass {
    static staticField = "test";
    static staticMethod(): void {}

    field = 1;
    method(): void {}
}

abstract class TestAbstractClass {
    abstract execute(): void;
}

describe("Class<I, P, A>", () => {
    it("should represent constructable classes", () => {
        expectTypeOf<Class<TestClass, []>>()
            .toMatchTypeOf<new () => TestClass>();
    });

    it("should represent abstract classes", () => {
        expectTypeOf<Class<TestAbstractClass, [], true>>()
            .toMatchTypeOf<abstract new () => TestAbstractClass>();
    });

    it("should reject abstract classes when Abs is false", () => {
        expectTypeOf<Class<TestAbstractClass, [], true>>()
            .not.toMatchTypeOf<Class<TestAbstractClass, []>>();
    });
});

describe("Class.Instance<T>", () => {
    it("should extract the instance type", () => {
        expectTypeOf<Class.Instance<typeof TestClass>>()
            .toEqualTypeOf<TestClass>();
    });
});

describe("Class.Prototype<T>", () => {
    it("should represent a class with a prototype", () => {
        expectTypeOf<typeof TestClass>()
            .toMatchTypeOf<Class.Prototype>();
    });
});

describe("Class.Constructor<T>", () => {
    it("should extract a constructor function", () => {
        expectTypeOf<Class.Constructor<typeof TestClass>>()
            .toEqualTypeOf<() => TestClass>();
    });

    it("should preserve constructor arguments", () => {
        class WithArgs {
            constructor(public name: string, public age: number) {}
        }

        expectTypeOf<Class.Constructor<typeof WithArgs>>()
            .toEqualTypeOf<(name: string, age: number) => WithArgs>();
    });
});

describe("Class.InstanceMethods<T>", () => {
    it("should extract instance methods", () => {
        expectTypeOf<Class.InstanceMethods<typeof TestClass>>()
            .toEqualTypeOf<"method">();
    });
});

describe("Class.InstanceFields<T>", () => {
    it("should extract instance fields", () => {
        expectTypeOf<Class.InstanceFields<typeof TestClass>>()
            .toEqualTypeOf<"field">();
    });
});

describe("Class.InstanceProps<T>", () => {
    it("should extract all instance properties", () => {
        expectTypeOf<Class.InstanceProps<typeof TestClass>>()
            .toEqualTypeOf<"field" | "method">();
    });
});

describe("Class.StaticMethods<T>", () => {
    it("should extract static methods", () => {
        expectTypeOf<Class.StaticMethods<typeof TestClass>>()
            .toEqualTypeOf<"staticMethod">();
    });
});

describe("Class.StaticFields<T>", () => {
    it("should extract static fields", () => {
        expectTypeOf<Class.StaticFields<typeof TestClass>>()
            .toEqualTypeOf<"staticField">();
    });
});

describe("Class.StaticProps<T>", () => {
    it("should extract all static properties", () => {
        expectTypeOf<Class.StaticProps<typeof TestClass>>()
            .toEqualTypeOf<"prototype" | "staticField" | "staticMethod">();
    });
});

/* Func */
describe("Func<T, A, R>", () => {
    it("should support default generic parameters", () => {
        expectTypeOf<Func>().toBeFunction();
    });

    it("should preserve arguments and return types", () => {
        type Test = Func<void, [string, number], boolean>;

        expectTypeOf<Test>().parameters.toEqualTypeOf<[string, number]>();
        expectTypeOf<Test>().returns.toBeBoolean();
        expectTypeOf<Test>().thisParameter.toBeVoid();
    });
});

describe("Func.Async<T, A, R>", () => {
    it("should return a Promise or PromiseLike", () => {
        expectTypeOf<Func.Async<void, [string], number>>()
            .returns.toEqualTypeOf<Promise<number> | PromiseLike<number>>();
    });
});

describe("Func.Args<T>", () => {
    it("should extract function arguments", () => {
        type Test = Func.Args<(name: string, age: number) => void>;

        expectTypeOf<Test>().toEqualTypeOf<[name: string, age: number]>();
    });
});

describe("Func.Ret<T>", () => {
    it("should extract the return type", () => {
        expectTypeOf<Func.Ret<() => string>>().toBeString();
        expectTypeOf<Func.Ret<() => number>>().toBeNumber();
        expectTypeOf<Func.Ret<() => void>>().toBeVoid();
    });
});

describe("Func.This<T>", () => {
    it("should extract the this parameter", () => {
        type Test = Func.This<(this: HTMLElement, e: Event) => void>;

        expectTypeOf<Test>().toEqualTypeOf<HTMLElement>();
    });

    it("should return unknown when no this parameter exists", () => {
        expectTypeOf<Func.This<() => void>>().toBeUnknown();
    });
});

describe("Func.Predicate<T>", () => {
    it("should accept one argument and return boolean", () => {
        expectTypeOf<Func.Predicate<string>>()
            .parameters.toEqualTypeOf<[string]>();

        expectTypeOf<Func.Predicate<string>>().returns.toBeBoolean();
    });
});

describe("Func.Consumer<T>", () => {
    it("should accept one argument and return void", () => {
        expectTypeOf<Func.Consumer<string>>()
            .parameters.toEqualTypeOf<[string]>();

        expectTypeOf<Func.Consumer<string>>().returns.toBeVoid();
    });
});

describe("Func.Supplier<T>", () => {
    it("should accept no arguments and return its specified type", () => {
        expectTypeOf<Func.Supplier<string>>()
            .parameters.toEqualTypeOf<[]>();

        expectTypeOf<Func.Supplier<string>>().returns.toBeString();
    });
});

describe("Func.UnaryOperator<T>", () => {
    it("should accept and return the same type", () => {
        expectTypeOf<Func.UnaryOperator<number>>()
            .parameters.toEqualTypeOf<[number]>();

        expectTypeOf<Func.UnaryOperator<number>>().returns.toBeNumber();
    });
});

describe("Func.BinaryOperator<T>", () => {
    it("should accept two arguments of the same type", () => {
        expectTypeOf<Func.BinaryOperator<number>>()
            .parameters.toEqualTypeOf<[number, number]>();

        expectTypeOf<Func.BinaryOperator<number>>().returns.toBeNumber();
    });
});

describe("Func.AsyncConsumer<T>", () => {
    it("should return a Promise or PromiseLike of void", () => {
        expectTypeOf<Func.AsyncConsumer<string>>()
            .returns.toEqualTypeOf<Promise<void> | PromiseLike<void>>();
    });
});

describe("Func.AsyncSupplier<T>", () => {
    it("should return a Promise or PromiseLike of its specified type", () => {
        expectTypeOf<Func.AsyncSupplier<number>>()
            .returns.toEqualTypeOf<Promise<number> | PromiseLike<number>>();
    });
});

describe("Func.AsyncPredicate<T>", () => {
    it("should return a Promise or PromiseLike of boolean", () => {
        expectTypeOf<Func.AsyncPredicate<string>>()
            .returns.toEqualTypeOf<Promise<boolean> | PromiseLike<boolean>>();
    });
});

describe("Func.AsyncUnaryOperator<T>", () => {
    it("should return a Promise or PromiseLike of its argument type", () => {
        expectTypeOf<Func.AsyncUnaryOperator<number>>()
            .returns.toEqualTypeOf<Promise<number> | PromiseLike<number>>();
    });
});

describe("Func.AsyncBinaryOperator<T>", () => {
    it("should return a Promise or PromiseLike of its argument type", () => {
        expectTypeOf<Func.AsyncBinaryOperator<number>>()
            .parameters.toEqualTypeOf<[number, number]>();

        expectTypeOf<Func.AsyncBinaryOperator<number>>()
            .returns.toEqualTypeOf<Promise<number> | PromiseLike<number>>();
    });
});

/* Obj */
type ObjTest = {
    name: string;
    age: number;
    readonly id: number;
    method(): void;
    readonlyMethod: () => void;
};

describe("Obj.Properties<T>", () => {
    it("should extract non-function properties", () => {
        expectTypeOf<Obj.Properties<ObjTest>>()
            .toEqualTypeOf<"name" | "age" | "id">();
    });

    it("should return never for objects without properties", () => {
        expectTypeOf<Obj.Properties<{}>>().toBeNever();
    });
});

describe("Obj.Getters<T>", () => {<T>
    it("should extract readonly properties", () => {
        expectTypeOf<Obj.Getters<ObjTest>>()
            .toEqualTypeOf<"id">();
    });

    it("should exclude writable properties", () => {
        expectTypeOf<Obj.Getters<{ name: string }>>()
            .toBeNever();
    });
});

describe("Obj.Setters<T>", () => {
    it("should extract writable properties", () => {
        expectTypeOf<Obj.Setters<ObjTest>>()
            .toEqualTypeOf<"name" | "age">();
    });

    it("should exclude readonly properties", () => {
        expectTypeOf<Obj.Setters<{ readonly id: number }>>()
            .toBeNever();
    });
});

describe("Obj.Writable<T>", () => {
    it("should extract writable properties", () => {
        expectTypeOf<Obj.Writable<ObjTest>>()
            .toEqualTypeOf<"name" | "age">();
    });

    it("should exclude readonly properties", () => {
        expectTypeOf<Obj.Writable<{ readonly id: number }>>()
            .toBeNever();
    });
});

describe("Obj.Accessor<T>", () => {
    it("should extract getters and setters", () => {
        expectTypeOf<Obj.Accessor<ObjTest>>()
            .toEqualTypeOf<"name" | "age" | "id">();
    });

    it("should return never when no accessors exist", () => {
        expectTypeOf<Obj.Accessor<{}>>().toBeNever();
    });
});

/* Bool */
describe("Bool.Falsy<T>", () => {
    it("should extract falsy values", () => {
        expectTypeOf<Bool.Falsy<true | false>>().toEqualTypeOf<false>();

        expectTypeOf<Bool.Falsy<"hello" | "" | "world">>()
            .toEqualTypeOf<"">();

        expectTypeOf<Bool.Falsy<1 | 0 | 2>>().toEqualTypeOf<0>();

        expectTypeOf<Bool.Falsy<0n | 1n>>().toEqualTypeOf<0n>();

        expectTypeOf<Bool.Falsy<null | undefined | string>>()
            .toEqualTypeOf<null | undefined>();
    });

    it("should preserve broad types", () => {
        expectTypeOf<Bool.Falsy<string>>().toBeNever();
        expectTypeOf<Bool.Falsy<number>>().toBeNever();
        expectTypeOf<Bool.Falsy<boolean>>().toEqualTypeOf<false>();
    });
});

describe("Bool.Truthy<T>", () => {
    it("should extract truthy values", () => {
        expectTypeOf<Bool.Truthy<true | false>>().toEqualTypeOf<true>();

        expectTypeOf<Bool.Truthy<"hello" | "" | "world">>()
            .toEqualTypeOf<"hello" | "world">();

        expectTypeOf<Bool.Truthy<1 | 0 | 2>>()
            .toEqualTypeOf<1 | 2>();

        expectTypeOf<Bool.Truthy<null | undefined | string>>()
            .toEqualTypeOf<string>();
    });

    it("should use its default type", () => {
        expectTypeOf<Bool.Truthy>()
            .toEqualTypeOf<string | number | boolean | object | symbol>();
    });

    it("should preserve broad types", () => {
        expectTypeOf<Bool.Truthy<string>>().toBeString();
        expectTypeOf<Bool.Truthy<number>>().toBeNumber();
    });
});

/* Tuple */
describe("Tuple<T, L>", () => {
    it("should create a tuple of the specified length", () => {
        expectTypeOf<Tuple<string, 3>>()
            .toEqualTypeOf<[string, string, string]>();
    });

    it("should support zero-length tuples", () => {
        expectTypeOf<Tuple<string, 0>>()
            .toEqualTypeOf<[]>();
    });

    it("should preserve the specified element type", () => {
        expectTypeOf<Tuple<number, 2>>()
            .toEqualTypeOf<[number, number]>();
    });

    it("should fall back to an array when exceeding the recursion limit", () => {
        expectTypeOf<Tuple<string, 41>>()
            .toEqualTypeOf<string[]>();
    });

    it("should support readonly-compatible element types", () => {
        expectTypeOf<Tuple<readonly string[], 2>>()
            .toEqualTypeOf<[readonly string[], readonly string[]]>();
    });
});

/* Num */
describe("Num.Increment<T>", () => {
    it("should increment numeric literals", () => {
        expectTypeOf<Num.Increment<0>>().toEqualTypeOf<1>();
        expectTypeOf<Num.Increment<1>>().toEqualTypeOf<2>();
        expectTypeOf<Num.Increment<5>>().toEqualTypeOf<6>();
    });

    it("should support larger numeric literals", () => {
        expectTypeOf<Num.Increment<39>>().toEqualTypeOf<40>();
    });
});

describe("Num.Decrement<T>", () => {
    it("should decrement numeric literals", () => {
        expectTypeOf<Num.Decrement<1>>().toEqualTypeOf<0>();
        expectTypeOf<Num.Decrement<2>>().toEqualTypeOf<1>();
        expectTypeOf<Num.Decrement<5>>().toEqualTypeOf<4>();
    });

    it("should return never when decrementing zero", () => {
        expectTypeOf<Num.Decrement<0>>().toBeNever();
    });
});

/* Str */
describe("Str.Case", () => {
    it("should accept supported case conventions", () => {
        expectTypeOf<"camel">().toExtend<Str.Case>();
        expectTypeOf<"kebab">().toExtend<Str.Case>();
        expectTypeOf<"pascal">().toExtend<Str.Case>();
        expectTypeOf<"snake">().toExtend<Str.Case>();
        expectTypeOf<"train">().toExtend<Str.Case>();
        expectTypeOf<"dot">().toExtend<Str.Case>();
    });

    it("should reject unsupported case conventions", () => {
        expectTypeOf<"uppercase">().not.toExtend<Str.Case>();
        expectTypeOf<"invalid">().not.toExtend<Str.Case>();
    });
});

/* Arr */
describe("Arr<T>", () => {
    it("should accept non-empty arrays", () => {
        expectTypeOf<Arr<string>>()
            .toMatchTypeOf<[string, ...string[]] | null>();
    });

    it("should accept null", () => {
        expectTypeOf<null>().toExtend<Arr<string>>();
    });

    it("should reject empty arrays", () => {
        expectTypeOf<[]>().not.toExtend<Arr<string>>();
    });
});

describe("Arr.Flatten<T>", () => {
    it("should flatten nested arrays", () => {
        expectTypeOf<Arr.Flatten<string[][]>>().toEqualTypeOf<string[]>();

        expectTypeOf<Arr.Flatten<number[][][]>>().toEqualTypeOf<number[]>();
    });

    it("should preserve non-nested arrays", () => {
        expectTypeOf<Arr.Flatten<string[]>>().toEqualTypeOf<string[]>();
    });

    it("should preserve tuples", () => {
        expectTypeOf<Arr.Flatten<[string, number]>>()
            .toEqualTypeOf<[string, number]>();
    });

    it("should flatten readonly arrays", () => {
        expectTypeOf<Arr.Flatten<readonly (readonly string[])[]>>()
            .toEqualTypeOf<readonly string[]>();
    });
});

describe("Arr.Present<T>", () => {
    it("should require at least one element", () => {
        expectTypeOf<Arr.Present<string>>()
            .toEqualTypeOf<[string, ...string[]]>();
    });

    it("should support custom element types", () => {
        expectTypeOf<Arr.Present<number>>()
            .toEqualTypeOf<[number, ...number[]]>();
    });

    it("should default to unknown", () => {
        expectTypeOf<Arr.Present>()
            .toEqualTypeOf<[unknown, ...unknown[]]>();
    });

    it("should reject empty arrays", () => {
        expectTypeOf<[]>().not.toExtend<Arr.Present<string>>();
    });
});

describe("Arr.Min<T, L>", () => {
    it("should require the specified minimum length", () => {
        expectTypeOf<Arr.Min<string, 2>>()
            .toEqualTypeOf<[string, string, ...string[]]>();

        expectTypeOf<Arr.Min<number, 3>>()
            .toEqualTypeOf<[number, number, number, ...number[]]>();
    });

    it("should support zero minimum length", () => {
        expectTypeOf<Arr.Min<string, 0>>()
            .toEqualTypeOf<string[]>();
    });

    it("should support custom element types", () => {
        expectTypeOf<Arr.Min<boolean, 1>>()
            .toEqualTypeOf<[boolean, ...boolean[]]>();
    });
});

describe("Arr.SortMode<T>", () => {
    it("should provide string sorting modes", () => {
        expectTypeOf<"alpha">().toExtend<Arr.SortMode<string>>();
        expectTypeOf<"alpha-reverse">().toExtend<Arr.SortMode<string>>();
    });

    it("should provide number sorting modes", () => {
        expectTypeOf<"increasing">().toExtend<Arr.SortMode<number>>();
        expectTypeOf<"decreasing">().toExtend<Arr.SortMode<number>>();
    });

    it("should provide date sorting modes", () => {
        expectTypeOf<"earlier">().toExtend<Arr.SortMode<Date>>();
        expectTypeOf<"later">().toExtend<Arr.SortMode<Date>>();
    });

    it("should reject unsupported types", () => {
        expectTypeOf<Arr.SortMode<boolean>>().toBeNever();
        expectTypeOf<Arr.SortMode<object>>().toBeNever();
    });

    it("should reject invalid sorting modes", () => {
        expectTypeOf<"random">().not.toExtend<Arr.SortMode<string>>();
        expectTypeOf<"alpha">().not.toExtend<Arr.SortMode<number>>();
    });
});

describe("Arr.Safe<T>", () => {
    it("should convert empty tuples to null", () => {
        expectTypeOf<Arr.Safe<[]>>().toBeNull();
    });

    it("should convert non-empty tuples to present arrays", () => {
        expectTypeOf<Arr.Safe<[string, number]>>()
            .toEqualTypeOf<Arr.Present<string | number>>();
    });

    it("should convert regular arrays to nullable non-empty arrays", () => {
        expectTypeOf<Arr.Safe<string[]>>()
            .toEqualTypeOf<Arr<string>>();
    });

    it("should support readonly tuples", () => {
        expectTypeOf<Arr.Safe<readonly [string, number]>>()
            .toEqualTypeOf<Arr.Present<string | number>>();
    });

    it("should support readonly arrays", () => {
        expectTypeOf<Arr.Safe<readonly string[]>>()
            .toEqualTypeOf<Arr<string>>();
    });
});