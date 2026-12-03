// This module uses Object.assign to assign to globalThis. 
// Do NOT add any exported members that are not in the documentation
export class RuntimeError {
    name = 'RuntimeError' as const;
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

export const MalformedError = error();
export const ParameterError = error();
export const CopyError = error();
export const ConstraintError = error();
export const NotImplementedError = error();
export const CloneError = error();
export const ZeroError = error(RangeError);
export const ParameterMismatchError = error(ParameterError);