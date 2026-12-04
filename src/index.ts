if (
    typeof window === 'undefined' || 
    typeof document === 'undefined'
) throw new Error("Opti requires a browser environment.");

// Import helpers and rest of code
const { setGetter, setReadOnly, throwPlaceholder } = await import('./helpers');
const Registry =   await import('./registry');
const Globals =    await import('./globals');
const Objects =    await import('./objects');
const Primitives = await import('./primitives');
const Arrays =     await import('./arrays');
const Dom =        await import('./dom');
const Errors =     await import('./errors');
const Struct =     await import('./struct');


globalThis.Opti = {
    version() {
        return {
            major: 1,
            minor: 0,
            patch: 0,
            toString(includePatch = true) {
                return `${this.major}.${this.minor}${includePatch ? '.' + this.patch : ""}`;
            }
        };
    }
};

// Others may depend on these
//@ts-expect-error Not assignable because of #private properties
globalThis.Struct = Struct.Struct;
globalThis.Registries = Registry.Registries;
globalThis.Future = Promise;
Array.prototype.asArr = Arrays.asArr;

// Errors
globalThis.RuntimeError = Errors.RuntimeError;
globalThis.CloneError = Errors.CloneError;
globalThis.NotImplementedError = Errors.NotImplementedError;
globalThis.AssertionError = Errors.AssertionError;
globalThis.ZeroError = Errors.ZeroError;
globalThis.MalformedError = Errors.MalformedError;
globalThis.ParameterError = Errors.ParameterError;
globalThis.ParameterMismatchError = Errors.ParameterMismatchError;
globalThis.CopyError = Errors.CopyError;
globalThis.ConstraintError = Errors.ConstraintError;
globalThis.FloatingPointError = Errors.FloatingPointError;

// eslint-disable-next-line prefer-arrow-callback
globalThis.placeholder = new Proxy(function () {}, {
    get:            throwPlaceholder,
    set:            throwPlaceholder,
    has:            throwPlaceholder,
    ownKeys:        throwPlaceholder,
    getPrototypeOf: throwPlaceholder,
    apply:          throwPlaceholder,
    construct:      throwPlaceholder
});

// f(...)
setReadOnly(globalThis, 'f', <T, P extends unknown[], R>(
    iife: Func<T, P, R>,
    args?: P,
    thisArg?: T
): R => iife.apply(thisArg as T, (args || []) as P));

globalThis.assert = Globals.assert;
globalThis.sleep = Globals.sleep;
globalThis.Enum = Globals.Enum;
globalThis.Tuple = Globals.Tuple;
globalThis.isEmpty = Globals.isEmpty;

[HTMLDocument, Document].forEach(el => el.prototype.ready = Dom.ready);
[HTMLDocument, Document].forEach(el => el.prototype.leaving = Dom.leaving);
[HTMLDocument, Document].forEach(el => el.prototype.css = Dom.documentCss);

Node.prototype.$ = Dom.$;
Node.prototype.$$ = Dom.$$;
Node.prototype.getParent = Dom.getParent;
Node.prototype.getAncestor = Dom.getAncestor;
Node.prototype.getSiblings = Dom.getSiblings;
Node.prototype.getChildren = Dom.getChildren;

Element.prototype.copy = Dom.copy;
Element.prototype.txt = Dom.text;
Element.prototype.html = Dom.html;
Element.prototype.addClass = Dom.addClass;
Element.prototype.removeClass = Dom.removeClass;
Element.prototype.toggleClass = Dom.toggleClass;
Element.prototype.hasClass = Dom.hasClass;
Element.prototype.attr = Dom.attr;

HTMLElement.prototype.css = Dom.css;
HTMLElement.prototype.show = Dom.show;
HTMLElement.prototype.hide = Dom.hide;
HTMLElement.prototype.toggle = Dom.toggle;
setGetter(HTMLElement.prototype, 'isVisible', Dom.isVisible);

setGetter(HTMLInputElement.prototype, 'val', Dom.val);
HTMLFormElement.prototype.serialize = Dom.serialize;

NodeList.prototype.addClass = Dom.addClassList;
NodeList.prototype.removeClass = Dom.removeClassList;
NodeList.prototype.toggleClass = Dom.toggleClassList;

HTMLCollection.prototype.addClass = Dom.addClassList;
HTMLCollection.prototype.removeClass = Dom.removeClassList;
HTMLCollection.prototype.toggleClass = Dom.toggleClassList;

String.prototype.remove = Primitives.remove;
String.prototype.removeCaptured = Primitives.removeCaptured;
String.prototype.contains = Primitives.contains;
String.prototype.capitalize = Primitives.capitalize;
String.prototype.toCase = Primitives.toCase;

Number.prototype.repeat = Primitives.repeat;

Function.debounce = Objects.debounce;
Function.throttle = Objects.throttle;
Function.memo = Objects.memo;

Array.prototype.unique = Arrays.unique;
Array.prototype.chunk = Arrays.chunk;
Array.prototype.pluck = Arrays.pluck;
Array.prototype.pluckLast = Arrays.pluckLast;
Array.prototype.relocate = Arrays.relocate;
Array.prototype.relocateTo = Arrays.relocateTo;
Array.prototype.replace = Arrays.replace;
Array.prototype.sortBy = Arrays.sortBy;
Array.prototype.insert = Arrays.insert;

Math.randomRange = Objects.randomRange;
Math.randomIntRange = Objects.randomIntRange;

Object.clone = Objects.clone;
Object.forEach = Objects.forEach;

Date.at = Objects.atDate;

export {};