import type {} from "../types/index.d.ts";
if (typeof window === "undefined" || typeof document === "undefined")
    throw new Error("Opti requires a browser environment.");

// Import helpers and rest of code
const { weak, strong } = await import("./helpers");
const Registry = await import("./registry");
const Globals = await import("./globals");
const Objects = await import("./objects");
const Primitives = await import("./primitives");
const Arrays = await import("./arrays");
const Dom = await import("./dom");
const Errors = await import("./errors");
const Struct = await import("./struct");

export function throwPlaceholder(): never {
    throw new Errors.NotImplementedError(
        "The placeholder value is intended for use in development. Consider using an actual value instead."
    );
}

strong(globalThis, "Opti", {
    version() {
        return {
            major: 1,
            minor: 0,
            patch: 0,
            toString(includePatch = true) {
                return `${this.major}.${this.minor}${includePatch ? "." + this.patch : ""}`;
            }
        };
    }
});

// Others may depend on these
//@ts-expect-error Not assignable because of #private properties
weak(globalThis, 'Struct', Struct.Struct);
weak(globalThis, 'Registries', Registry.Registries);
weak(globalThis, 'Future', Promise);
weak(Array.prototype, 'asArr', Arrays.asArr);

// Errors
weak(globalThis, 'RuntimeError', Errors.RuntimeError);
weak(globalThis, 'CloneError', Errors.CloneError);
weak(globalThis, 'NotImplementedError', Errors.NotImplementedError);
weak(globalThis, 'AssertionError', Errors.AssertionError);
weak(globalThis, 'ZeroError', Errors.ZeroError);
weak(globalThis, 'MalformedError', Errors.MalformedError);
weak(globalThis, 'ParameterError', Errors.ParameterError);
weak(globalThis, 'CopyError', Errors.CopyError);
weak(globalThis, 'ConstraintError', Errors.ConstraintError);
weak(globalThis, 'FloatingPointError', Errors.FloatingPointError);

// eslint-disable-next-line prefer-arrow-callback
weak(globalThis, 'placeholder', new Proxy(function () { }, {
    get: throwPlaceholder,
    set: throwPlaceholder,
    has: throwPlaceholder,
    ownKeys: throwPlaceholder,
    getPrototypeOf: throwPlaceholder,
    apply: throwPlaceholder,
    construct: throwPlaceholder
}));

// f(...)
weak(globalThis, 'f',
    <T, P extends unknown[], R>(iife: Func<T, P, R>, args?: P, thisArg?: T): R => iife.apply(thisArg as T, (args || []) as P));

weak(globalThis, 'assert', Globals.assert);
weak(globalThis, 'sleep', Globals.sleep);
weak(globalThis, 'Enum', Globals.Enum);
weak(globalThis, 'Tuple', Globals.Tuple);
weak(globalThis, 'isEmpty', Globals.isEmpty);

[HTMLDocument, Document].forEach((el) => weak(el.prototype, 'ready', Dom.ready));
[HTMLDocument, Document].forEach((el) => weak(el.prototype, 'leaving', Dom.leaving));
[HTMLDocument, Document].forEach((el) => weak(el.prototype, 'css', Dom.documentCss));

weak(Node.prototype, '$', Dom.$);
weak(Node.prototype, '$$', Dom.$$);
weak(Node.prototype, 'getParent', Dom.getParent);
weak(Node.prototype, 'getAncestor', Dom.getAncestor);
weak(Node.prototype, 'getSiblings', Dom.getSiblings);
weak(Node.prototype, 'getChildren', Dom.getChildren);

weak(Element.prototype, 'copy', Dom.copy);
weak(Element.prototype, 'txt', Dom.text);
weak(Element.prototype, 'html', Dom.html);
weak(Element.prototype, 'addClass', Dom.addClass);
weak(Element.prototype, 'removeClass', Dom.removeClass);
weak(Element.prototype, 'toggleClass', Dom.toggleClass);
weak(Element.prototype, 'hasClass', Dom.hasClass);
weak(Element.prototype, 'attr', Dom.attr);

weak(HTMLElement.prototype, 'css', Dom.css);
weak(HTMLElement.prototype, 'show', Dom.show);
weak(HTMLElement.prototype, 'hide', Dom.hide);
weak(HTMLElement.prototype, 'toggle', Dom.toggle);
weak(HTMLElement.prototype, { key: 'isVisible', get: Dom.isVisible });

weak(HTMLInputElement.prototype, { key: 'val', get: Dom.val });
weak(HTMLFormElement.prototype, 'serialize', Dom.serialize);

weak(NodeList.prototype, 'addClass', Dom.addClassList);
weak(NodeList.prototype, 'removeClass', Dom.removeClassList);
weak(NodeList.prototype, 'toggleClass', Dom.toggleClassList);

weak(HTMLCollection.prototype, 'addClass', Dom.addClassList);
weak(HTMLCollection.prototype, 'removeClass', Dom.removeClassList);
weak(HTMLCollection.prototype, 'toggleClass', Dom.toggleClassList);

weak(String.prototype, 'remove', Primitives.remove);
weak(String.prototype, 'removeCaptured', Primitives.removeCaptured);
weak(String.prototype, 'contains', Primitives.contains);
weak(String.prototype, 'capitalize', Primitives.capitalize);
weak(String.prototype, 'toCase', Primitives.toCase);

weak(Number.prototype, 'repeat', Primitives.repeat);

weak(Function, 'debounce', Objects.debounce);
weak(Function, 'throttle', Objects.throttle);
weak(Function, 'memo', Objects.memo);

weak(Array.prototype, 'unique', Arrays.unique);
weak(Array.prototype, 'chunk', Arrays.chunk);
weak(Array.prototype, 'pluck', Arrays.pluck);
weak(Array.prototype, 'pluckLast', Arrays.pluckLast);
weak(Array.prototype, 'relocate', Arrays.relocate);
weak(Array.prototype, 'relocateTo', Arrays.relocateTo);
weak(Array.prototype, 'replace', Arrays.replace);
weak(Array.prototype, 'sortBy', Arrays.sortBy);
weak(Array.prototype, 'insert', Arrays.insert);

weak(Math, 'randomRange', Objects.randomRange);
weak(Math, 'randomIntRange', Objects.randomIntRange);

weak(Object, 'clone', Objects.clone);
weak(Object, 'forEach', Objects.forEach);

weak(Date, 'at', Objects.atDate);

// oxlint-disable-next-line typescript/no-useless-empty-export
export { };
