import type {} from "../types/index.d.ts";

if (typeof window === "undefined" || typeof document === "undefined") throw new Error("Opti requires a browser environment.");

// Import helpers and rest of code
const { strong } = await import("./helpers");
const Registry = await import("./registry");
const Globals = await import("./globals");
const Objects = await import("./objects");
const Primitives = await import("./primitives");
const Arrays = await import("./arrays");
const Dom = await import("./dom");
const Errors = await import("./errors");
const Struct = await import("./struct");

export function throwPlaceholder(): never {
    throw new Errors.NotImplementedError("The placeholder value is intended for use in development. Consider using an actual value instead.");
}

strong(globalThis, "Opti", {
    value: {
        version() {
            const [major, minor, patch] = __VERSION__;

            return {
                major,
                minor,
                patch,
                toString(includePatch = true) {
                    return `${this.major}.${this.minor}${includePatch ? "." + this.patch : ""}`;
                }
            };
        }
    }
});

strong(globalThis, {
    //@ts-expect-error Not assignable because of #private properties
    Struct: Struct.Struct,
    Registries: Registry.Registries,
    Future: Promise,

    // Errors
    RuntimeError: Errors.RuntimeError,
    CloneError: Errors.CloneError,
    NotImplementedError: Errors.NotImplementedError,
    ZeroError: Errors.ZeroError,
    MalformedError: Errors.MalformedError,
    ParameterError: Errors.ParameterError,
    CopyError: Errors.CopyError,
    ConstraintError: Errors.ConstraintError,
    FloatingPointError: Errors.FloatingPointError,

    $placeholder: new Proxy(() => {}, {
        get: throwPlaceholder,
        set: throwPlaceholder,
        has: throwPlaceholder,
        ownKeys: throwPlaceholder,
        getPrototypeOf: throwPlaceholder,
        apply: throwPlaceholder,
        construct: throwPlaceholder
    }),
    $f<T, P extends unknown[], R>(iife: Func<T, P, R>, thisArg?: T, ...args: P): R {
        return iife.apply(thisArg as T, args);
    },
    Enum: Globals.Enum,
    Tuple: Globals.Tuple
});

// Add HTMLDocument if it doesn't work
strong(Document.prototype, {
    $ready: Dom.ready,
    $leaving: Dom.leaving,
    $css: Dom.documentCss
});

strong(Node.prototype, {
    $: Dom.$,
    $$: Dom.$$,
    $parent: Dom.getParent,
    $ancestor: Dom.getAncestor,
    $siblings: Dom.getSiblings,
    $children: Dom.getChildren,
});

strong(Element.prototype, {
    $copy: Dom.copy,
    $txt: Dom.text,
    $html: Dom.html,
    $addClass: Dom.addClass,
    $removeClass: Dom.removeClass,
    $toggleClass: Dom.toggleClass,
    $hasClass: Dom.hasClass,
    $attr: Dom.attr,
});
strong(HTMLElement.prototype, {
    $css: Dom.css,
    $show: Dom.show,
    $hide: Dom.hide,
    $toggle: Dom.toggle,
});

strong(HTMLElement.prototype, "$isVisible", { get: Dom.isVisible });
strong(HTMLInputElement.prototype, "$val", { get: Dom.val });
strong(HTMLFormElement.prototype, {
    $serialize: Dom.serialize,
});

strong(NodeList.prototype, {
    $addClass: Dom.addClassList,
    $removeClass: Dom.removeClassList,
    $toggleClass: Dom.toggleClassList,
});

strong(HTMLCollection.prototype, {
    $addClass: Dom.addClassList,
    $removeClass: Dom.removeClassList,
    $toggleClass: Dom.toggleClassList,
});

strong(String.prototype, {
    $remove: Primitives.remove,
    $removeCaptured: Primitives.removeCaptured,
    $contains: Primitives.contains,
    $capitalize: Primitives.capitalize,
    $toCase: Primitives.toCase,
});

strong(Number.prototype, {
    $repeat: Primitives.repeat,
});

strong(Function, {
    $debounce: Objects.debounce,
    $throttle: Objects.throttle,
    $memo: Objects.memo
});
strong(Array.prototype, {
    $unique: Arrays.unique,
    $chunk: Arrays.chunk,
    $pluck: Arrays.pluck,
    $pluckLast: Arrays.pluckLast,
    $relocate: Arrays.relocate,
    $relocateTo: Arrays.relocateTo,
    $replace: Arrays.replace,
    $sorted: Arrays.sorted,
    $insert: Arrays.insert,
    $asArr: Arrays.asArr
});

strong(Math, {
    $randomRange: Objects.randomRange,
    $randomIntRange: Objects.randomIntRange
});

strong(Object, {
    $clone: Objects.clone,
    $forEach: Objects.forEach
});

strong(Date, {
    $at: Objects.atDate
});

// oxlint-disable-next-line typescript/no-useless-empty-export
export {};
