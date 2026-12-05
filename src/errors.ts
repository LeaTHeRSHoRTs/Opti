export class RuntimeError {
    name = "RuntimeError" as const;
    message: string;
    cause: unknown;
    stack: string | undefined;

    public constructor(message: string = "", cause: unknown = "") {
        this.message = message;
        this.cause = cause;
        this.stack = new Error(message).stack?.replace(/^Error/, this.name);
    }

    toString(): string {
        return Error.prototype.toString.call(this);
    }
}

/** Error helper function for making errors */
function error(Base: ErrorClass = Error): ErrorClass {
    return class extends Base {
        name = this.constructor.name;
    };
}

export class AssertionError extends Error {
    constructor(message?: string) {
        super("Assertion failed" + (message ? `: ${message}` : ""));
    }

    name = "AssertionError";
}

export class ParameterError<T extends Class<Error> | null> extends Error {
    readonly error: T;

    constructor(err: T, message?: string, options?: ErrorOptions) {
        super(message, options);
        this.name = `${this.constructor.name}${err ? `(${err.name})` : ""}`;
        this.error = err;
    }
}

export const MalformedError = error();
export const CopyError = error();
export const ConstraintError = error();
export const NotImplementedError = error();
export const CloneError = error();
export const ZeroError = error(RangeError);
export const FloatingPointError = error(RangeError);
