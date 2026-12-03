if (
    typeof window === 'undefined' || 
    typeof document === 'undefined'
) throw new Error("Opti requires a browser environment.");

// Import helpers and rest of code
const { setGetter, setReadOnly, throwPlaceholder } = await import('./helpers');
const Classes =  await import('./classes');
const Doc =      await import('./document');
const Elements = await import('./nodes');
const Errors =   await import('./errors');
const Globals =  await import('./globals');
const Lists =    await import('./collections');
const Arrays =   await import('./arrays');
const Misc =     await import('./misc');
const Reg =      await import('./registry');
const StructClass = await import("./struct");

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
globalThis.Registries = Reg.Registries;
globalThis.InternalRegistries = Reg.InternalRegistries;
globalThis.Future = Promise;

//@ts-expect-error Not assignable because of #private properties
globalThis.Struct = StructClass.Struct;
console.log("AFTER STRUCT:", typeof globalThis.Struct);
Array.prototype.asArr = Arrays.asArr;

// Errors
globalThis.CloneError = Errors.CloneError;
globalThis.NotImplementedError = Errors.NotImplementedError;
globalThis.AssertionError = Errors.AssertionError;
globalThis.ZeroError = Errors.ZeroError;
globalThis.MalformedError = Errors.MalformedError;
globalThis.ParameterError = Errors.ParameterError;
globalThis.ParameterMismatchError = Errors.ParameterMismatchError;
globalThis.CopyError = Errors.CopyError;
globalThis.ConstraintError = Errors.ConstraintError;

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
globalThis.Enum = Classes.Enum;
globalThis.Tuple = Classes.Tuple;
globalThis.isEmpty = Globals.isEmpty;

[HTMLDocument, Document].forEach(el => el.prototype.ready = Doc.ready);
[HTMLDocument, Document].forEach(el => el.prototype.leaving = Doc.leaving);
[HTMLDocument, Document].forEach(el => el.prototype.css = Doc.documentCss);

Node.prototype.$ = Elements.$;
Node.prototype.$$ = Elements.$$;
Node.prototype.getParent = Elements.getParent;
Node.prototype.getAncestor = Elements.getAncestor;
Node.prototype.getSiblings = Elements.getSiblings;
Node.prototype.getChildren = Elements.getChildren;

Element.prototype.copy = Elements.copy;
Element.prototype.txt = Elements.text;
Element.prototype.html = Elements.html;
Element.prototype.addClass = Elements.addClass;
Element.prototype.removeClass = Elements.removeClass;
Element.prototype.toggleClass = Elements.toggleClass;
Element.prototype.hasClass = Elements.hasClass;
Element.prototype.attr = Elements.attr;

HTMLElement.prototype.css = Elements.css;
HTMLElement.prototype.show = Elements.show;
HTMLElement.prototype.hide = Elements.hide;
HTMLElement.prototype.toggle = Elements.toggle;
setGetter(HTMLElement.prototype, 'isVisible', Elements.isVisible);

setGetter(HTMLInputElement.prototype, 'val', Elements.val);
HTMLFormElement.prototype.serialize = Elements.serialize;

NodeList.prototype.addClass = Lists.addClassList;
NodeList.prototype.removeClass = Lists.removeClassList;
NodeList.prototype.toggleClass = Lists.toggleClassList;

HTMLCollection.prototype.addClass = Lists.addClassList;
HTMLCollection.prototype.removeClass = Lists.removeClassList;
HTMLCollection.prototype.toggleClass = Lists.toggleClassList;

String.prototype.remove = Misc.remove;
String.prototype.contains = Misc.contains;
String.prototype.capitalize = Misc.capitalize;
String.prototype.toCase = Misc.toCase;

Number.prototype.repeat = Misc.repeat;

Function.debounce = Misc.debounce;
Function.throttle = Misc.throttle;
Function.memo = Misc.memo;

Array.prototype.unique = Arrays.unique;
Array.prototype.chunk = Arrays.chunk;
Array.prototype.pluck = Arrays.pluck;
Array.prototype.pluckLast = Arrays.pluckLast;
Array.prototype.relocate = Arrays.relocate;
Array.prototype.relocateTo = Arrays.relocateTo;
Array.prototype.replace = Arrays.replace;
Array.prototype.sortBy = Arrays.sortBy;
Array.prototype.insert = Arrays.insert;

Math.randomRange = Misc.randomRange;
Math.randomIntRange = Misc.randomIntRange;

Object.clone = Misc.clone;
Object.forEach = Misc.forEach;

Date.at = Misc.atDate;

export {};