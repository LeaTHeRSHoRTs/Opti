describe("_", () => {
    it("should be equivalent to unknown", () => {
        expectTypeOf<_>().toBeUnknown();
    });
});

describe("placeholder", () => {
    it("should be equivalent to any, even with type params", () => {
        expectTypeOf<placeholder>().toBeAny();
        expectTypeOf<placeholder<number>>().toBeAny();
        expectTypeOf<placeholder<number, string>>().toBeAny();
        expectTypeOf<placeholder<number, string, boolean>>().toBeAny();
        expectTypeOf<placeholder<number, string, boolean, unknown[]>>().toBeAny();
    });
});
