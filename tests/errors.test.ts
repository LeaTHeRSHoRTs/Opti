import "opti";

const Errors: { name: string, instance: ErrorClass }[] = [
    { name: "CloneError", instance: CloneError },
    { name: "NotImplementedError", instance: NotImplementedError },
    { name: "ZeroError", instance: ZeroError },
    { name: "MalformedError", instance: MalformedError },
    { name: "CopyError", instance: CopyError },
    { name: "ConstraintError", instance: ConstraintError },
    { name: "FloatingPointError", instance: FloatingPointError }
];

describe.each(Errors)("$name", ({ name, instance }) => {
    const normalInstance = new instance();
    const instanceWithMessage = new instance("myMessage");
    const instanceWithCause = new instance(undefined, { cause: "throwing" });
    const instanceWithAll = new instance("myMessage", { cause: "throwing" });

    it("should be a subclass of Error", () => {
        expect(normalInstance).toBeInstanceOf(Error);
    });

    it("should have the right name", () => {
        expect(normalInstance.name).toBe(instance.name);
    });

    it("should have the right message", () => {
        expect(normalInstance.message).toBe("");
        expect(instanceWithMessage.message).toBe("myMessage");
    });

    it("should be have the right cause", () => {
        expect(instanceWithCause.cause).toBe("throwing");
    });

    it("should be have the right message and cause", () => {
        expect(instanceWithAll.message).toBe("myMessage");
        expect(instanceWithAll.cause).toBe("throwing");
    });

    it("should give the right stack trace", () => {
        const error = new instance("Test error");

        expect(error.stack).toBeDefined();
        expect(error.stack).toContain(instance.name);
    });
});

describe("AssertionError", () => {
    const normalInstance = new AssertionError();
    const instanceWithMessage = new AssertionError("myMessage");

    it("should be a subclass of Error", () => {
        expect(normalInstance).toBeInstanceOf(Error);
    });

    it("should have the right name", () => {
        expect(normalInstance.name).toBe("AssertionError");
    });

    it("should have the right message", () => {
        expect(normalInstance.message).toBe("Assertion failed");
        expect(instanceWithMessage.message).toBe("Assertion failed: myMessage");
    });

    it("should give the right stack trace", () => {
        const error = new AssertionError("Test error");

        expect(error.stack).toBeDefined();
        expect(error.stack).toContain("AssertionError");
    });
});

describe("ParameterError", () => {
    const normalInstance = new ParameterError(null);
    const instanceWithMessage = new ParameterError(null, "myMessage");

    it("should be a subclass of Error", () => {
        expect(normalInstance).toBeInstanceOf(Error);
    });

    it("should have the right name", () => {
        expect(normalInstance.name).toBe("ParameterError");
    });

    it("should have the right message", () => {
        expect(normalInstance.message).toBe("");
        expect(instanceWithMessage.message).toBe("myMessage");
    });

    it("should give the right stack trace", () => {
        const error = new ParameterError(null, "Test error");

        expect(error.stack).toBeDefined();
        expect(error.stack).toContain("ParameterError");
    });

    it("should support exception reasons", () => {
        const error = new ParameterError(RangeError, "Test error");
        const error2 = new ParameterError(TypeError, "Test error");
        const error3 = new ParameterError(SyntaxError, "Test error");

        expect(error.message).toContain("ParameterError(RangeError)");
        expect(error2.message).toContain("ParameterError(TypeError)");
        expect(error3.message).toContain("ParameterError(SyntaxError)");

        expect(error.message).toContain("Test error");
        expect(error2.message).toContain("Test error");
        expect(error3.message).toContain("Test error");
    });
});

describe("RuntimeError", () => {
    const normalInstance = new RuntimeError();
    const instanceWithMessage = new RuntimeError("myMessage");
    const instanceWithCause = new RuntimeError(undefined, "throwing");
    const instanceWithAll = new RuntimeError("myMessage", "throwing");

    it("should not be a subclass of Error", () => {
        expect(normalInstance).not.toBeInstanceOf(Error);
    });

    it("should have the right name", () => {
        expect(normalInstance.name).toBe("RuntimeError");
        expect(normalInstance.toString()).toBe("RuntimeError");
    });

    it("should have the right message", () => {
        expect(normalInstance.message).toBe("");
        expect(instanceWithMessage.message).toBe("myMessage");
        expect(instanceWithMessage.toString()).toBe("RuntimeError: myMessage");
    });

    it("should be have the right cause", () => {
        expect(instanceWithCause.cause).toBe("throwing");
    });

    it("should be have the right message and cause", () => {
        expect(instanceWithAll.message).toBe("myMessage");
        expect(instanceWithAll.cause).toBe("throwing");
    });

    it("should give the right stack trace", () => {
        expect(normalInstance.stack).toBeDefined();
        expect(normalInstance.stack).toContain(normalInstance.name);
    });

    it("should not be catch-able using the Error class or Error class", () => {
        let caught: unknown;

        try {
            throw new RuntimeError();
        } catch (e) {
            caught = e;
        }

        expect(caught).toBeInstanceOf(RuntimeError);
        expect(caught).not.toBeInstanceOf(Error);
    });
});
