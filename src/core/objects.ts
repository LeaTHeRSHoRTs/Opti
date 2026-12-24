import { CloneError, FloatingPointError } from "./errors";

/* Function */
export function throttle<T, A extends unknown[], R>(func: Func<T, A, R>, ms: number): Func<T, A, R | null> {
    let timer: ReturnType<typeof setTimeout> | null = null;
    let storedArgs: A | null = null;
    let context: T | null = null;

    return function (this: T, ...rest: A): R | null {
        if (timer) {
            storedArgs = rest;
            // eslint-disable-next-line typescript/no-this-alias
            context = this;
            return null;
        }

        // Leading execution
        const result = func.apply(this, rest);

        const startTimer = () => {
            timer = setTimeout(() => {
                if (storedArgs) {
                    func.apply(context as T, storedArgs);
                    storedArgs = null;
                    context = null;
                    startTimer(); // Restart to handle the next window
                } else {
                    timer = null;
                }
            }, ms);
        };

        startTimer();
        return result;
    };
}

export function debounce<T, A extends unknown[], R>(func: Func<T, A, R>, ms: number): Func<T, A, Future<R>> {
    let timer: ReturnType<typeof setTimeout> | null = null;
    let pending: Promise<R> | null = null;
    let resolve: ((value: R) => void) | null = null;
    let reject: ((reason: unknown) => void) | null = null;

    return function (this: T, ...rest: A): Future<R> {
        if (timer) {
            clearTimeout(timer);
        }

        if (!pending) {
            pending = new Promise<R>((res, rej) => {
                resolve = res;
                reject = rej;
            });
        }

        const args = rest;

        timer = setTimeout(() => {
            timer = null;

            try {
                resolve?.(func.apply(this, args));
            } catch (error) {
                reject?.(error);
            }

            pending = null;
            resolve = null;
            reject = null;
        }, ms);

        return pending;
    };
}

const memoStore = new WeakMap<Func, Map<string, unknown>>();
export function memo<T extends Func>(func: T): T {
    // Always check the registry first for persistent state
    let cache = memoStore.get(func) as Map<string, Func.Ret<T>>;

    if (!cache) {
        cache = new Map<string, Func.Ret<T>>();
        memoStore.set(func, cache);
    }

    return function (this: Func.This<T>, ...rest: Func.Args<T>): Func.Ret<T> {
        const cacheKey = JSON.stringify(rest);
        const cachedResult = cache.get(cacheKey);
        if (cachedResult !== undefined) {
            return cachedResult;
        }

        // 2. Compute and store directly under the string key
        const result = func.apply(this, rest);
        cache.set(cacheKey, result);
        return result;
    } as T;
}

/* Date */
export function atDate(year: number, monthIndex: number, date?: number, hours?: number, minutes?: number, seconds?: number, ms?: number): number {
    return new Date(year, monthIndex, date, hours, minutes, seconds, ms).getTime();
}

/* Object */
export function clone<T>(object: symbol, deep?: boolean): never;
export function clone<T>(object: T, deep?: boolean): T;
export function clone<T>(object: T, deep: boolean = true): T {
    if (typeof object === "symbol") {
        throw new CloneError("Symbols cannot be cloned");
    }

    // If it's null or undefined, no point cloning it
    if (object === null || object === undefined || typeof object !== "object") {
        return object;
    }

    // Clone date's specially
    if (object instanceof Date) {
        return new Date(object.getTime()) as T;
    }

    // Handle Arrays deeply
    if (Array.isArray(object)) {
        return deep ? (object.map(i => clone(i)) as T) : ([...object] as T);
    }

    // Handle Maps
    if (object instanceof Map) {
        return new Map([...object].map(([k, v]) => [deep ? clone(k) : k, deep ? clone(v) : v])) as T;
    }

    // Handle Sets
    if (object instanceof Set) {
        return new Set([...object].map(item => (deep ? clone(item) : item))) as T;
    }

    // If it's not deep, clone using spreads
    if (!deep) return { ...object };

    // Handle plain objects
    const proto: object = Object.getPrototypeOf(object);
    const result = Object.create(proto);

    for (const key of Reflect.ownKeys(object)) {
        const value = Reflect.get(object, key);
        Reflect.set(result, key, deep ? clone(value, true) : value);
    }

    return result;
}

export function forEach<T>(object: T, iterator: (key: keyof T, value: T[keyof T]) => unknown): void {
    for (const key in object) {
        if (Object.prototype.hasOwnProperty.call(object, key)) {
            iterator(key, object[key]);
        }
    }
}

/* Math */
export function randomRange(minOrMax: number, max?: number): number {
    const min = max === undefined ? Math.min(0, minOrMax) : Math.min(minOrMax, max);
    const upper = max === undefined ? Math.max(0, minOrMax) : Math.max(minOrMax, max);

    return Math.random() * (upper - min) + min;
}

export function randomIntRange(minOrMax: number, max?: number): number {
    if (!Number.isInteger(minOrMax) || (max !== undefined && !Number.isInteger(max))) {
        throw new ParameterError(
            FloatingPointError,
            "Cannot set the limit to a floating point number. Limits must be whole numbers (integers) on the function randomIntRange"
        );
    }

    const min = max === undefined ? Math.min(0, minOrMax) : Math.min(minOrMax, max);
    const upper = max === undefined ? Math.max(0, minOrMax) : Math.max(minOrMax, max);

    return Math.floor(Math.random() * (upper - min + 1)) + min;
}
