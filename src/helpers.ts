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

type SpecPropertyDescriptor<T, V> =
    | {
        value?: V;
        writable?: boolean;
        enumerable?: boolean;
    } | {
        get?: (this: T) => V;
        set?: (this: T, v: V) => void;
        writable?: never;
        enumerable?: boolean;
    };

type OwnProperties<T> = {
    // oxlint-disable-next-line typescript/no-wrapper-object-types typescript/no-restricted-types
    [K in keyof T as K extends keyof Object ? never : K]: T[K]
};
export function weak<T extends object>(
    obj: T,
    props: Partial<OwnProperties<T>>
): void;
export function weak<T extends object, K extends keyof T>(
    obj: T,
    key: K,
    value: SpecPropertyDescriptor<T, T[K]>
): void;
export function weak<T extends object>(
    obj: T,
    keyOrProps: PropertyKey | Partial<T>,
    value?: PropertyDescriptor
): void {
    if (typeof keyOrProps !== 'object') { // Individual
        if (Object.hasOwn(obj, keyOrProps)) {
            console.warn(`[Opti] Failed to assign ${String(keyOrProps)} to object ${obj.constructor.name}. Property is already defined`);
            return;
        }

        Object.defineProperty(obj, keyOrProps, {
            configurable: true,
            enumerable: false,
            ...value
        });
        return;
    }

    for (const key of Reflect.ownKeys(keyOrProps)) {
        if (Object.hasOwn(obj, key)) {
            console.warn(`[Opti] Failed to assign ${String(key)} to object ${obj.constructor.name}. Property is already defined`);
            continue;
        }

        Object.defineProperty(obj, key, {
            configurable: true,
            enumerable: false,
            writable: true,
            value: Reflect.get(keyOrProps, key)
        });
    }
}

export function strong<T extends object>(
    obj: T,
    props: Partial<OwnProperties<T>>
): void;
export function strong<T extends object, K extends keyof T>(
    obj: T,
    key: K,
    value: SpecPropertyDescriptor<T, T[K]>
): void;
export function strong<T extends object>(
    obj: T,
    keyOrProps: PropertyKey | Partial<T>,
    value?: PropertyDescriptor
): void {
    if (typeof keyOrProps !== 'object') { // Individual
        if (Object.hasOwn(obj, keyOrProps)) {
            throw new ReferenceError(`[Opti] Failed to assign ${String(keyOrProps)} to object ${obj.constructor.name}. Property is already defined`);
        }

        Object.defineProperty(obj, keyOrProps, {
            configurable: false,
            enumerable: false,
            ...value
        });
        return;
    }

    for (const key of Reflect.ownKeys(keyOrProps)) {
        if (Object.hasOwn(obj, key)) {
            throw new ReferenceError(`[Opti] Failed to assign ${String(key)} to object ${obj.constructor.name}. Property is already defined`);
        }

        Object.defineProperty(obj, key, {
            configurable: false,
            enumerable: false,
            writable: false,
            value: Reflect.get(keyOrProps, key)
        });
    }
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
