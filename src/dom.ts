import { asArr } from "./arrays";
import { CopyError, RuntimeError } from "./errors";
import call from "./helpers";
import { toCase } from "./primitives";

/* Helpers */

/**
 * Parses the value into a number if the number is valid, otherwise parses as a string
 * @param unit The value to parse, as a string
 * @returns The value, parsed
 */
function parseUnit(unit: string): string | number {
    unit = unit.trim();

    if (unit === "") return unit;
    if (/^0(?:\.0+)?[a-z%]+$/i.test(unit)) return 0;
    if (!isNaN(Number(unit))) return Number(unit);
    
    return unit;
}

/* Document */
export function ready(callback: (this: Document, ev: Event) => unknown): void {
    document.addEventListener("DOMContentLoaded", callback);
}

export function leaving(callback: (this: Document, ev: Event) => unknown): void {
    let called = false;

    function handler(e: Event) {
        if (called) return;

        try {
            callback.call(document, e);
        } finally {
            called = true;
        }
    }

    if ("onbeforeunload" in window) {
        window.addEventListener("beforeunload", handler, { once: true });
    }

    if ("onpagehide" in window) {
        window.addEventListener("pagehide", handler, { once: true });
    }

    document.addEventListener(
        "visibilitychange",
        (e) => {
            if (document.visibilityState === "hidden") {
                handler(e);
            }
        },
        { once: true }
    );
}

export function documentCss(element: keyof HTMLElementTagNameMap): CSS.Object;
export function documentCss(element: keyof HTMLElementTagNameMap, object: Obj.NullableValues<CSS.Object>): void;
export function documentCss(element: string): Partial<Record<keyof CSSStyleDeclaration, string>>;
export function documentCss(element: string, object: Obj.NullableValues<CSS.Object>): void;
export function documentCss(
    element: string,
    object?: Obj.NullableValues<CSS.Object>
): CSS.Object | void {
    // Refine and validate the selector
    const selector = element.trim();
    if (!selector) throw new SyntaxError("Selector cannot be empty.");

    // Fetch the opti-styles element in the document for opti
    let styleTag: HTMLStyleElement | null = document.querySelector<HTMLStyleElement>("style[opti-styles]");

    if (!styleTag) {
        styleTag = document.createElement("style");
        styleTag.setAttribute("opti-styles", "");
        document.head.appendChild(styleTag);
    }

    const sheet = styleTag.sheet;

    if (!sheet) throw new RuntimeError("Could not initialize stylesheet for the $css method.");

    let ruleIndex = -1;
    const existingStyles: StringRecord<string> = {};

    // Go through all the css rules
    for (const [i, rule] of Array.from(sheet.cssRules).entries()) {
        if (rule instanceof CSSStyleRule && rule.selectorText === selector) {
            // The correct selector has been hit
            ruleIndex = i;

            // Set all styles in this rule
            for (const name of rule.style) {
                existingStyles[name] = rule.style.getPropertyValue(name).trim();
            }
            break;
        }
    }

    if (!object || Object.keys(object).length === 0) {
        return existingStyles;
    }

    // Convert camelCase to kebab-case
    const newStyles: StringRecord<string | null> = {};
    for (const [prop, value] of Object.entries(object)) {
        if (value !== undefined) {
            const kebab = prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
            newStyles[kebab] = value === null ? null : value.toString();
        }
    }

    const styleString = Object.entries({ ...existingStyles, ...newStyles })
        .filter(([, value]) => value !== null)
        .map(([prop, value]) => `${prop}: ${value};`)
        .join(" ");

    if (ruleIndex !== -1) {
        sheet.deleteRule(ruleIndex);
    }

    sheet.insertRule(`${selector} { ${styleString} }`, sheet.cssRules.length);
}

/* Nodes */
export function getParent(this: ChildNode): ParentNode | null {
    return this.parentElement;
}

export function getAncestor(this: Node, arg: string | number): Node | null {
    // Case 1: numeric level
    if (typeof arg === "number") {
        if (arg === 0) return this;

        let node = this.parentNode;
        for (let i = 1; i < arg; i++) {
            if (!node) return null;
            node = node.parentNode;
        }
        return node;
    }

    // Case 2: selector string
    const selector = arg;
    let el = this instanceof Element ? this : this.parentElement;
    while (el) {
        if (el.matches(selector)) return el;
        el = el.parentElement;
    }
    return null;
}

export function getChildren(this: Node): Arr<ChildNode> {
    return call(asArr, Array.from(this.childNodes));
}

export function getSiblings(this: ChildNode, inclusive: true): Arr.Present<ChildNode>;
export function getSiblings(this: ChildNode, inclusive?: false): Arr<ChildNode>;
export function getSiblings(this: ChildNode, inclusive?: boolean): Arr<ChildNode> {
    if (!this.parentNode) {
        if (inclusive) return [this];
        return null;
    }

    const siblings = Array.from(this.parentNode.childNodes);
    if (inclusive) {
        return call(asArr, siblings); // Include current node as part of siblings
    } else {
        return call(
            asArr,
            siblings.filter((node) => !node.isSameNode(this))
        );
    }
}

export function $(this: ParentNode, selector: string): Element | null {
    if (selector.includes(",")) throw new SyntaxError("Invalid query selector: commas are not allowed in query selectors that can only select 1 element");
    return this.querySelector(selector);
}

export function $$(this: ParentNode, selector: string): Arr<Element> {
    return call(asArr, Array.from(this.querySelectorAll(selector)));
}

/* Elements */

export function addClass(this: Element, elClass: string): void {
    this.classList.add(elClass);
}

export function removeClass(this: Element, elClass: string): void {
    this.classList.remove(elClass);
}

export function toggleClass(this: Element, elClass: string): boolean {
    return this.classList.toggle(elClass);
}

export function hasClass(this: Element, elClass: string): boolean {
    return this.classList.contains(elClass);
}

export function css(this: HTMLElement): CSS.Object;
export function css(this: HTMLElement, key: CSS.PropertyName): string | number;
export function css(this: HTMLElement, key: CSS.PropertyName, value: string | number | null): void;
export function css(this: HTMLElement, key: Obj.NullableValues<CSS.Object>): void;
export function css(this: HTMLElement, key?: CSS.PropertyName | Obj.NullableValues<CSS.Object>, value?: string | number | null): CSS.Object | string | number | void;
export function css(this: HTMLElement, key?: CSS.PropertyName | Obj.NullableValues<CSS.Object>, value?: string | number | null): CSS.Object | string | number | void {
    const icss = this.style;

    // If request for all styles
    if (!key) {
        // Return all styles
        const result: Record<string, string | number> = {};
        for (const prop of icss) {
            const camelProp = call(toCase, prop, 'camel');
            const style = icss.getPropertyValue(prop).trim();

            result[camelProp] = parseUnit(style);
        }

        return result;
    }

    // If there's a key
    if (typeof key === "string") {
        if (value === undefined) {
            // The user wants the current value
            return parseUnit(icss.getPropertyValue(call(toCase, key, 'kebab')).trim());
        } else if (value === null) {
            // The user wants to remove the current value
            icss.removeProperty(call(toCase, key, 'kebab'));
        } else {
            // There's a value as well
            icss.setProperty(call(toCase, key, 'kebab'), value.toString());
        }
    } else {
        // Set multiple
        for (const [prop, ival] of Object.entries(key)) {
            if (ival === null) {
                icss.removeProperty(call(toCase, prop, 'kebab'));
                continue;
            }

            icss.setProperty(call(toCase, prop, 'kebab'), ival.toString());
        }
    }
}

export function html(this: Element): string;
export function html(this: Element, input: string): void;
export function html(this: Element, input?: string): string | void {
    if (input) {
        this.innerHTML = input;
    } else return this.innerHTML;
}

export function text(this: Element, firstText?: string | ((oldText: string) => string), ...input: string[]): string {
    // If text is provided, update the textContent
    if (firstText !== undefined) {
        if (typeof firstText === "string") {
            input.unshift(firstText); // Add the text parameter to the beginning of the input array
            this.textContent = input.join(" ");
        } else {
            this.textContent = firstText(this.textContent);
        }
    }
    return this.textContent;
}

export function attr<T extends Element, K extends keyof T>(this: T, key: K, value?: T[K]): T[K] | void {
    if (value) {
        this[key] = value;
    } else return this[key];
}

export function show(this: HTMLElement): void {
    call(css, this, "visibility", "visible");
}

export function hide(this: HTMLElement): void {
    call(css, this, "visibility", "hidden");
}

export function toggle(this: HTMLElement): void {
    if (call(css, this, "visibility") === "visible" || call(css, this, "visibility") === "") {
        call(hide, this);
    } else {
        call(show, this);
    }
}

const defaultCopy: Required<Omit<ElementCopyOptions, "fallbackId">> = {
    copyStyles: true,
    copyAttributes: true,
    copyChildren: false,
    copyAll: false,
};

export function copy<T extends Element>(this: T, object: ElementCopyOptions): T;
export function copy<T extends Element>(this: T, children?: boolean): T;
export function copy<T extends Element>(this: T, childrenOrObject?: boolean | ElementCopyOptions): T;
export function copy<T extends Element>(this: T, childrenOrObject: boolean | ElementCopyOptions = true): T {
    let options: ElementCopyOptions;
    if (typeof childrenOrObject === "boolean") {
        options = {
            ...defaultCopy,
            copyChildren: childrenOrObject
        };
    } else {
        options = {
            ...defaultCopy,
            ...childrenOrObject
        };
    }

    const { 
        copyAll,
        copyAttributes,
        copyChildren,
        copyStyles,
        fallbackId
    } = options;

    // Check if there would be an ID conflict if cloned
    if (this.id !== "" && (fallbackId === undefined || fallbackId === this.id)) {
        throw new CopyError("The duplicate element would have the same ID as the source element. Set a fallbackId to prevent ID duplication");
    }

    // Clone the element
    const clone = copyAttributes || copyAll
        ? this.cloneNode(false) as T
        : document.createElementNS(this.namespaceURI, this.tagName) as T;

    // Set the ID afterwards to prevent ID conflicts, if the user specified they want to
    if (this.id !== "" && fallbackId !== null && fallbackId !== undefined) {
        clone.id = fallbackId;
    }
 
    // Handle special elements separately
    if (this instanceof HTMLInputElement && clone instanceof HTMLInputElement) {
        clone.value = this.value;
    }

    if (this instanceof HTMLOptionElement && clone instanceof HTMLOptionElement) {
        clone.value = this.value;
        clone.selected = this.selected;
    }

    // Copy children
    if (copyChildren || copyAll) {
        for (const child of Array.from(this.childNodes)) {
            const childCopy = child instanceof Element
                ? call(copy, child, true)
                : child.cloneNode(true);
    
            clone.appendChild(childCopy);
        }
    }

    if (copyStyles || copyAll) {
        if (this instanceof HTMLElement && clone instanceof HTMLElement) {
            clone.style.cssText = this.style.cssText;
        }
    }

    return clone;
}

export function isVisible(this: HTMLElement): boolean {
    if (!this.isConnected) return false;

    const elCss = window.getComputedStyle(this);

    return elCss.display !== "none" && elCss.visibility !== "hidden" && parseFloat(elCss.opacity) > 0;
}

/* Collections */
export function addClassList<T extends Element>(this: Iterable<T>, elClass: string): void {
    for (const el of this) {
        call(addClass, el, elClass);
    }
}

export function removeClassList<T extends Element>(this: Iterable<T>, elClass: string): void {
    for (const el of this) {
        call(removeClass, el, elClass);
    }
}

export function toggleClassList<T extends Element>(this: Iterable<T>, elClass: string): void {
    for (const el of this) {
        call(toggleClass, el, elClass);
    }
}

/* Specific html elements */
export function serialize(this: HTMLFormElement): string {
    const formData = new FormData(this);

    const entries: [string, string][] = [];

    formData.forEach((value, key) => {
        entries.push([key, value instanceof File ? value.name : value]);
    });

    return entries
        .map(([key, value]) => {
            return encodeURIComponent(key) + "=" + encodeURIComponent(value);
        })
        .join("&");
}

export function val(this: HTMLInputElement): InputValueAccessor {
    // oxlint-disable-next-line typescript/no-this-alias
    const self = this;

    return {
        asBoolean(): boolean | null {
            switch (self.type) {
                case "checkbox":
                case "radio":
                    return self.checked;
                default:
                    if (self.value === "true" || self.value === "1") return true;
                    if (self.value === "false" || self.value === "0") return false;

                    // For anything else (text, number, etc.), parse as truthy
                    return null;
            }
        },
        asNumber() {
            const num = self.valueAsNumber;
            return Number.isNaN(num) ? null : num;
        },
        asDate() {
            let date = self.valueAsDate;

            // Try recursively if the input type is time, because dates are important here
            if (!date && self.type === "time") {
                date = ((value) => {
                    const [h, m, s] = value.split(":");
                    const [sec, ms] = (s ?? "0").split(".");
                    const innerDate = new Date();
                    innerDate.setHours(+(h || 0), +(m || 0), +(sec || 0), +(ms || 0));
                    return innerDate;
                })(self.value);
            }
            return date;
        },
        asString() {
            return self.value;
        },
        inferred() {
            const dateVal = this.asDate();
            if (dateVal !== null) return dateVal;

            const numVal = this.asNumber();
            if (numVal !== null && !isNaN(numVal)) return numVal;

            // Only attempt the wide boolean inference path if authorized by your flag
            const boolVal = this.asBoolean();
            if (boolVal !== null) return boolVal;

            return this.asString();
        },
        get type(): "boolean" | "date" | "string" | "number" {
            if (self.valueAsDate && !isNaN(self.valueAsDate.getTime())) {
                return "date";
            } else if (!isNaN(self.valueAsNumber)) {
                return "number";
            } else if (self.value === "true" || self.value === "false" || self.value === "1" || self.value === "0") {
                return "boolean";
            } else {
                return "string";
            }
        }
    };
}
