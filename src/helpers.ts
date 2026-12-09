export default function call<T, A extends _[], R>(func: Func<T, A, R>, thisArg: T, ...args: A): R {
    return func.call(thisArg, ...args);
}

export function setGetter<T>(object: T, prop: keyof T, getter: () => unknown): void {
    Object.defineProperty(object, prop, {
        get: getter,
        enumerable: false,
        configurable: true
    });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function placeholderFunc(): any {
    throw new Error("Not implemented");
}

type SpecPropertyDescriptor<T, K extends keyof T> =
    | {
        key: K;
        value?: T[K];
        writable?: boolean;
        enumerable?: boolean;
    } | {
        key: K;
        get?: (this: T) => T[K];
        set?: (this: T, v: T[K]) => void;
        writable?: never;
        enumerable?: boolean;
    };

export function weak<T extends object, K extends keyof T>(obj: T, key: K, value: T[K]): void;
export function weak<T extends object, K extends keyof T>(obj: T, desc: SpecPropertyDescriptor<T, K>): void;
export function weak<T extends object, K extends keyof T>(obj: T, keyOrDesc: K | SpecPropertyDescriptor<T, K>, value?: T[K]): void {
    if (typeof keyOrDesc === "object") {
        if (Object.hasOwn(obj, keyOrDesc.key)) {
            console.warn(`[Opti] Failed to assign ${String(keyOrDesc.key)} to object ${obj.constructor.name}. Property is already defined`);
            return;
        }

        const { key, ...descriptor } = keyOrDesc;

        Object.defineProperty(obj, key, {
            configurable: true,
            enumerable: false,
            ...descriptor
        });
        return;
    }

    if (Object.hasOwn(obj, keyOrDesc)) {
        console.warn(`[Opti] Failed to assign ${String(keyOrDesc)} to object ${obj.constructor.name}. Property is already defined`);
        return;
    }

    Object.defineProperty(obj, keyOrDesc, {
        value,
        configurable: true,
        enumerable: false,
        writable: false
    });
}

export function strong<T extends object, K extends keyof T>(obj: T, key: K, value: T[K]): void;
export function strong<T extends object, K extends keyof T>(obj: T, desc: SpecPropertyDescriptor<T, K>): void;
export function strong<T extends object, K extends keyof T>(obj: T, keyOrDesc: K | SpecPropertyDescriptor<T, K>, value?: T[K]): void {
    if (typeof keyOrDesc === "object") {
        if (Object.hasOwn(obj, keyOrDesc.key))
            throw new ReferenceError(`[Opti] Failed to assign ${String(keyOrDesc.key)} to object ${obj.constructor.name}. Property is already defined`);

        const { key, ...descriptor } = keyOrDesc;

        Object.defineProperty(obj, key, {
            configurable: false,
            enumerable: false,
            ...descriptor
        });
        return;
    }

    if (Object.hasOwn(obj, keyOrDesc))
        throw new ReferenceError(`[Opti] Failed to assign ${String(keyOrDesc)} to object ${obj.constructor.name}. Property is already defined`);

    Object.defineProperty(obj, keyOrDesc, {
        value: Object.freeze(value),
        configurable: false,
        enumerable: false,
        writable: false
    });
}

// Future
export function mixin<T extends Func>(fn: T, location: "HEAD", mixinFn: T): T;
export function mixin<T extends Func, This = ThisParameterType<T>, Ret = ReturnType<T>>(
    fn: T,
    location: "TAIL",
    mixinFn: (this: This & { mixin: { value: Ret } }, ...args: Parameters<T>) => Ret
): T;
export function mixin<T extends Func, This = Func.This<T>, Ret = Func.Ret<T>>(fn: T, location: "HEAD" | "TAIL", mixinFn: Func): T {
    switch (location) {
        case "HEAD":
            return function (this: This, ...args: Parameters<T>): Ret {
                mixinFn.call(this, ...args);
                return fn.call(this, ...args) as Ret;
            } as T;

        case "TAIL":
            return function (this: This, ...args: Parameters<T>): Ret {
                const result = fn.call(this, ...args);
                const self = Object.assign({ mixin: { value: result } }, this);
                mixinFn.call(self, ...args);
                return result as Ret;
            } as T;
    }
}
