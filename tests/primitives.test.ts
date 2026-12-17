import "opti";

/* String */

describe("String.#.$capitalize(): string", () => {
    it("should capitalize the first letter in the string", () => {
        expect("helloworld".$capitalize()).toBe("Helloworld");
    });

    it("should handle whitespace", () => {
        expect("  helloworld  ".$capitalize()).toBe("  Helloworld  ");
    });

    it("should handle strings that are already capitalised", () => {
        const str = "Helloworld";
        expect(str.$capitalize()).toBe(str);
    });
});

describe("String.#.$remove(finder: string | RegExp): string", () => {
    it("should remove a substring by a regular expression", () => {
        expect("Hello_ World_".$remove(/_/)).toBe("Hello World_");
        expect("Hello World _@Advanced".$remove(/_@/)).toBe("Hello World Advanced");
        expect("(hello) (Hello) World".$remove(/\(h\w+\)\s/)).toBe("(Hello) World");
    });

    it("should support the global regex flag to remove more than one occurrence", () => {
        expect("Hello_ World_".$remove(/_/g)).toBe("Hello World");
        expect("Hello_@_ World_@ _@Advanced".$remove(/_@_?/g)).toBe("Hello World Advanced");
        expect("(hello)(hello)(Hello) World".$remove(/\(h\w+\)/g)).toBe("(Hello) World");
    });

    it("should remove a substring by a string", () => {
        expect("Hello_ World_".$remove("_")).toBe("Hello World_");
        expect("Hello_  W World_".$remove("_  W")).toBe("Hello World_");
    });
});

describe("String.#.removeCaptured(/finder/): string", () => {
    it("should remove a captured substring by a regular expression", () => {
        expect("Hello_ World_".$removeCaptured(/(_)/)).toBe("Hello World_");
        expect("Hello World _@Advanced".$removeCaptured(/(_@)/)).toBe("Hello World Advanced");
        expect("(hello) (Hello) World".$removeCaptured(/(\(h\w+\)\s)/)).toBe("(Hello) World");
    });

    it("should support the global regex flag to remove more than one occurrence", () => {
        expect("Hello_ World_".$removeCaptured(/(_)/g)).toBe("Hello World");
        expect("Hello_@_ World_@ _@Advanced".$removeCaptured(/_@_?/g)).toBe("Hello World Advanced");
        expect("(hello)(hello)(Hello) World".$removeCaptured(/\(h\w+\)/g)).toBe("(Hello) World");
    });

    it("should work when the regex isnt just a capturing group", () => {
        expect("Hello_ World".$removeCaptured(/Hello(_)/)).toBe("Hello World");
        expect("Hello_@_ World_@ _@Advanced".$removeCaptured(/[odA](_@_?)/g)).toBe("Hello World Advanced");
        expect("(hello)(hello)(Hello) World".$removeCaptured(/(\(hello\)\(h\w+\))/g)).toBe("(Hello) World");
    });
});

describe(`String.#.$toCase("case"): string`, () => {
    const sample = "hello world example";

    it("should convert to kebab-case", () => {
        expect(sample.$toCase("kebab")).toBe("hello-world-example");
    });

    it("should convert to snake_case", () => {
        expect(sample.$toCase("snake")).toBe("hello_world_example");
    });

    it("should convert to dot.case", () => {
        expect(sample.$toCase("dot")).toBe("hello.world.example");
    });

    it("should convert to camelCase", () => {
        expect(sample.$toCase("camel")).toBe("helloWorldExample");
    });

    it("should convert to PascalCase", () => {
        expect(sample.$toCase("pascal")).toBe("HelloWorldExample");
    });

    it("should convert to Train-Case", () => {
        expect(sample.$toCase("train")).toBe("HelloWorldExample");
    });

    it("should handle a single word without spaces", () => {
        expect("word".$toCase("kebab")).toBe("word");
        expect("word".$toCase("camel")).toBe("word");
    });

    it("should handle multiple consecutive spaces", () => {
        const spaced = "a  b   c";
        expect(spaced.$toCase("kebab")).toBe("a-b-c");
        expect(spaced.$toCase("snake")).toBe("a_b_c");
        expect(spaced.$toCase("dot")).toBe("a.b.c");
        expect(spaced.$toCase("camel")).toBe("aBC");
    });
});

describe("String.#.$contains(finder: string | RegExp)", () => {
    it("should be able to find a value in a string", () => {
        expect("word".$contains("word")).toBeTruthy();
        expect("word".$contains(/word/)).toBeTruthy();
        expect("word".$contains(/\w+/)).toBeTruthy();
    });

    it("should not find the wrong values in a string", () => {
        expect("word".$contains("notWord")).toBeFalsy();
        expect("word".$contains(/\d+\w+/)).toBeFalsy();
        expect("word".$contains(/\d\d\w{2,}/)).toBeFalsy();
    });
});

/* Number */

describe("Number.#.$repeat((+i-););", () => {
    it("should iterate the amount of times as the number", () => {
        let i = 0;

        (5).$repeat(() => {
            i++;
        });

        expect(i).toBe(5);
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
    });

    it("clones arrays deeply", () => {
        const arr = [1, 2, [3, 4]];
        const copied = Object.$clone(arr);

        expect(copied).toEqual(arr);
        expect(copied).not.toBe(arr);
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
