import { asArr } from "./arrays";
import { CopyError, MalformedError } from "./errors";
import call from "./helpers";


/* Helpers */

function dashToCamel(str: string): string {
    return str.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

function camelToDash(str: string): string {
    return str.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
}

function parseTime(value: string): Date {
    const [h, m, s] = value.split(":");
    const [sec, ms] = (s ?? "0").split(".");
    const date = new Date();
    date.setHours(+(h || 0), +(m || 0), +(sec || 0), +(ms || 0));
    return date;
}

function parseUnit(unit: string): string | number {
    if (/^0[^.]?/.test(unit)) return 0;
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

export function documentCss(
    element: keyof HTMLElementTagNameMap
): Partial<Record<keyof CSSStyleDeclaration, string>>;
export function documentCss(
    element: keyof HTMLElementTagNameMap,
    object: Partial<Record<keyof CSSStyleDeclaration, string | number>>
): void;
export function documentCss(element: string): Partial<Record<keyof CSSStyleDeclaration, string>>;
export function documentCss(
    element: string,
    object: Partial<Record<keyof CSSStyleDeclaration, string | number>>
): void;
export function documentCss(
    element: string,
    object?: Partial<Record<keyof CSSStyleDeclaration, string | number>>
): Partial<Record<keyof CSSStyleDeclaration, string>> | void {
    const selector = element.trim();
    if (!selector) {
        throw new SyntaxError("Selector cannot be empty.");
    }

    let styleTag: HTMLStyleElement | null =
        document.querySelector<HTMLStyleElement>("style[js-styles]");

    if (!styleTag) {
        styleTag = document.createElement<"style">("style");
        styleTag.setAttribute("js-styles", "");
        document.head.appendChild(styleTag);
    }

    const sheet = styleTag.sheet as CSSStyleSheet;
    let ruleIndex = -1;
    const existingStyles: StringRecord<string> = {};

    for (let i = 0; i < sheet.cssRules.length; i++) {
        const rule = sheet.cssRules[i];
        if (rule instanceof CSSStyleRule && rule.selectorText === selector) {
            ruleIndex = i;
            const declarations = rule.style;
            for (let j = 0; j < declarations.length; j++) {
                const name = declarations[j];
                if (!name) continue;

                existingStyles[name] = declarations.getPropertyValue(name).trim();
            }
            break;
        }
    }

    if (!object || Object.keys(object).length === 0) {
        return existingStyles;
    }

    // Convert camelCase to kebab-case
    const newStyles: StringRecord<string> = {};
    for (const [prop, value] of Object.entries(object)) {
        if (value !== null && value !== undefined) {
            const kebab = prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
            newStyles[kebab] = value.toString();
        }
    }

    const mergedStyles = { ...existingStyles, ...newStyles };
    const styleString = Object.entries(mergedStyles)
        .map(([prop, value]) => `${prop}: ${value};`)
        .join(" ");

    if (ruleIndex !== -1) {
        sheet.deleteRule(ruleIndex);
    }

    try {
        sheet.insertRule(`${selector} { ${styleString} }`, sheet.cssRules.length);
    } catch (err) {
        console.error("Failed to insert CSS rule:", err, { selector, styleString });
    }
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
        if (el.matches(selector)) {
            return el;
        }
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
        return call(asArr, siblings.filter((node) => !node.isSameNode(this)));
    }
}

// oxlint-disable-next-line id-match
export function $(this: ParentNode, selector: string): Element | null {
    try {
        if (selector.includes(","))
            throw new SyntaxError(
                "commas are not allowed in query selectors that can only select 1 element"
            );
        return this.querySelector(selector);
    } catch (e) {
        if (e instanceof SyntaxError || (e instanceof DOMException && e.name === "SyntaxError")) {
            throw new MalformedError(`Invalid query selector: ${e.message}`, { cause: e });
        }

        throw e;
    }
}

// oxlint-disable-next-line id-match
export function $$(this: ParentNode, selector: string): Arr<Element> {
    try {
        return call(asArr, Array.from(this.querySelectorAll(selector)));
    } catch (e) {
        if (e instanceof SyntaxError || (e instanceof DOMException && e.name === "SyntaxError")) {
            throw new MalformedError(`Invalid query selector: ${e.message}`, { cause: e });
        }

        throw e;
    }
}

/* Elements */
export function addClass(this: Element, elClass: string): void {
    try {
        this.classList.add(elClass);
    } catch (e) {
        if (e instanceof DOMException) {
            throw new MalformedError(e.message, { cause: e });
        }

        throw e;
    }
}

export function removeClass(this: Element, elClass: string): void {
    try {
        this.classList.remove(elClass);
    } catch (e) {
        if (e instanceof DOMException) {
            throw new MalformedError(e.message, { cause: e });
        }

        throw e;
    }
}

export function toggleClass(this: Element, elClass: string): boolean {
    try {
        return this.classList.toggle(elClass);
    } catch (e) {
        if (e instanceof DOMException) {
            throw new MalformedError(e.message, { cause: e });
        }

        throw e;
    }
}

export function hasClass(this: Element, elClass: string): boolean {
    try {
        return this.classList.contains(elClass);
    } catch (e) {
        if (e instanceof DOMException) {
            throw new MalformedError(e.message, { cause: e });
        }

        throw e;
    }
}

export function css(this: HTMLElement): CSS.Object;
export function css(this: HTMLElement, key: CSS.PropertyName): string | number;
export function css(this: HTMLElement, key: CSS.PropertyName, value: string | number | null): void;
export function css(this: HTMLElement, key: CSS.Object): void;
export function css(
    this: HTMLElement,
    key?: CSS.PropertyName | CSS.Object,
    value?: string | number | null
): CSS.Object | string | number | void;
export function css(
    this: HTMLElement,
    key?: CSS.PropertyName | CSS.Object,
    value?: string | number | null
): CSS.Object | string | number | void;
export function css(
    this: HTMLElement,
    key?: CSS.PropertyName | CSS.Object,
    value?: string | number | null
): CSS.Object | string | number | void {
    const icss = this.style;

    // If request for computed styles or all styles
    if (!key) {
        // Return all styles
        const result: CSS.Object = {};
        for (let i = 0; i < icss.length; i++) {
            const prop: CSSStyleDeclaration[number] = icss[i] as CSSStyleDeclaration[number];

            if (!prop) continue;

            const camelProp = dashToCamel(prop);
            const style = icss.getPropertyValue(prop).trim();

            result[camelProp as keyof CSSStyleDeclaration] = parseUnit(style);
        }

        if (key === true) {
            const computed = window.getComputedStyle(this);
            const computedObj: CSS.Object = {};

            for (let i = 0; i < computed.length; i++) {
                const prop = computed[i];
                if (!prop) continue;
                const camelProp = dashToCamel(prop);
                const style = computed.getPropertyValue(prop).trim();
                computedObj[camelProp as keyof CSSStyleDeclaration] = parseUnit(style);
            }

            return Object.assign({}, result, computedObj);
        }

        return result;
    }

    if (typeof key === "string") {
        if (value === undefined) {
            return parseUnit(icss.getPropertyValue(camelToDash(key)).trim());
        } else if (value === null) {
            icss.removeProperty(camelToDash(key));
        } else {
            // Set one value
            if (key in icss) {
                icss.setProperty(camelToDash(key), value.toString());
            }
        }
    } else {
        // Set multiple
        for (const [prop, ival] of Object.entries(key)) {
            if (ival !== null && ival !== undefined) {
                icss.setProperty(camelToDash(prop), ival.toString());
            }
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

export function text(
    this: Element,
    internalText?: string | ((oldText: string) => string),
    ...input: string[]
): string {
    // If text is provided, update the textContent
    if (internalText !== undefined) {
        if (typeof internalText === "string") {
            input.unshift(internalText); // Add the text parameter to the beginning of the input array
            this.textContent = input.join(" ");
        } else {
            this.textContent = internalText(this.textContent);
        }
    }
    return this.textContent;
}

export function attr<T extends Element, K extends keyof T>(
    this: T,
    key: K,
    value?: T[K]
): T[K] | void {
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
    copyAll: false,
    copyAttributes: true,
    copyChildren: false,
    copyStyles: true
};

export function copy<T extends Element>(this: T, object: ElementCopyOptions): T;
export function copy<T extends Element>(this: T, children?: boolean): T;
export function copy<T extends Element>(
    this: T,
    childrenOrObject?: boolean | ElementCopyOptions
): T;
export function copy<T extends Element>(
    this: T,
    childrenOrObject: boolean | ElementCopyOptions = true
): T {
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

    if (this.id !== "" && !options.fallbackId) {
        throw new CopyError(
            "The duplicate element would have the same ID as the source element. Set a fallbackId to prevent ID duplication"
        );
    }

    const clone = document.createElementNS(this.namespaceURI, this.tagName) as T;

    if (options.copyAttributes || options.copyAll) {
        for (const attribute of Array.from(this.attributes)) {
            if (attribute.name === "id" && attribute.value !== "") {
                if (!options.fallbackId) {
                    console.warn("Fallback ID is not set. Skipping application of ID");
                    continue;
                } else {
                    this.id = options.fallbackId;
                }
            }

            clone.setAttribute(attribute.name, attribute.value);
        }
    }

    if (options.copyChildren || options.copyAll) {
        for (const child of Array.from(this.childNodes)) {
            if ("id" in child && child.id !== "") {
                console.warn(
                    "Child node has ID. Duplicate node IDs possible, skipping copy of IDs..."
                );
                child.id = "";
            }

            clone.appendChild(child.cloneNode(true));
        }
    }

    if (options.copyStyles || options.copyAll) {
        if (this instanceof HTMLElement && clone instanceof HTMLElement) {
            clone.style.cssText = this.style.cssText;
        }
    }

    return clone;
}

export function isVisible(this: HTMLElement): boolean {
    if (!this.isConnected) return false;

    const elCss = window.getComputedStyle(this);

    return (
        elCss.display !== "none" && elCss.visibility !== "hidden" && parseFloat(elCss.opacity) > 0
    );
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
                date = (value => {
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
            } else if (
                self.value === "true" ||
                self.value === "false" ||
                self.value === "1" ||
                self.value === "0"
            ) {
                return "boolean";
            } else {
                return "string";
            }
        }
    };
}
