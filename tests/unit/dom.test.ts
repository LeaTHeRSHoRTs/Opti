import "opti";

beforeEach(() => {
    document.head.innerHTML = "";
    document.body.innerHTML = "";
});

afterAll(() => {
    document.head.innerHTML = "";
    document.body.innerHTML = "";
});

/* Document */

describe("Document.#.$ready((@Document, Event););", () => {
    it("should run on DOMContentLoaded", async () => {
        const promise = new Promise<void>((resolve) => {
            document.$ready(() => {
                expect(true).toBeTruthy();
                resolve();
            });
        });

        document.dispatchEvent(new Event("DOMContentLoaded"));

        await promise;
    });
});

describe("Document.#.$leaving((@Document, Event););", () => {
    it("should run when the user attempts to leave using beforeunload", () => {
        const callback = vi.fn<() => void>();

        document.$leaving(callback);
        window.dispatchEvent(new Event("beforeunload"));

        expect(callback).toHaveBeenCalledOnce();
    });

    it("should run when the user attempts to leave using pagehide", () => {
        const callback = vi.fn<() => void>();

        document.$leaving(callback);
        window.dispatchEvent(new Event("pagehide"));

        expect(callback).toHaveBeenCalledOnce();
    });

    it("should run when the user attempts to leave using visibilitychange", () => {
        const callback = vi.fn<() => void>();

        Object.defineProperty(document, "visibilityState", {
            configurable: true,
            value: "hidden"
        });

        document.$leaving(callback);
        document.dispatchEvent(new Event("visibilitychange"));

        expect(callback).toHaveBeenCalledOnce();
    });
});

describe(`Document.#.$css.{
    (keyof HTMLElementTagNameMap): CSS.Object;
    (keyof HTMLElementTagNameMap, CSS.Object);
    ("selector"): CSS.Object;
    ("selector", CSS.Object);
}`, () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("should set the css for an element", () => {
        const div = document.createElement("div");
        div.className = "target";
        document.body.appendChild(div);

        document.$css("div.target", {
            color: "red"
        });

        const sheet = document.querySelector<HTMLStyleElement>("style[opti-styles]")?.sheet;

        expect(sheet).toBeDefined();

        const rule = Array.from(sheet?.cssRules ?? []).find((r) => r instanceof CSSStyleRule && r.selectorText === "div.target") as CSSStyleRule | null;

        expect(rule).toBeDefined();
        expect(rule?.style.color).toBe("red");
    });

    it("should be able to get the css for an element", () => {
        const div = document.createElement("div");
        div.className = "target";
        document.body.appendChild(div);

        const styleSheet = document.createElement("style");
        styleSheet.setAttribute("opti-styles", "");
        document.head.appendChild(styleSheet);

        expect(styleSheet.sheet).toBeDefined();

        // oxlint-disable-next-line typescript/no-non-null-assertion
        styleSheet.sheet!.insertRule("div.target { color: red; font-size: 20px }");

        expect(document.$css("div.target")).toHaveProperty("color");
        expect(document.$css("div.target").color).toBe("red");
    });

    it("should throw if no selector is specified", () => {
        expect(() => {
            document.$css("");
        }).toThrow(SyntaxError);
    });

    it("should fail if the existing stylesheet is unavailable", () => {
        const styles = document.createElement("style");
        styles.setAttribute("opti-styles", "");
        document.head.append(styles);

        vi.spyOn(styles, "sheet", "get").mockReturnValue(null);

        expect(document.querySelectorAll("style[opti-styles]").length).toBe(1);
        expect(styles.sheet).toBeNull();

        expect(() => {
            document.$css("div", { color: "red" });
        }).toThrow(RuntimeError);
    });

    it("should handle camelCase properties correctly", () => {
        document.$css("div", {
            backgroundColor: "red",
            borderTopWidth: "2px",
            marginLeft: "10px",
        });

        const rule = document.styleSheets[0]?.cssRules[0];

        expect(rule).toBeInstanceOf(CSSStyleRule);

        expect((rule as CSSStyleRule).style.getPropertyValue("background-color")).toBe("red");
        expect((rule as CSSStyleRule).style.getPropertyValue("border-top-width")).toBe("2px");
        expect((rule as CSSStyleRule).style.getPropertyValue("margin-left")).toBe("10px");
    });

    it("should merge existing CSS rules", () => {
        document.$css("div", { color: "red" });
        document.$css("div", { backgroundColor: "blue" });

        const sheet = document.querySelector<HTMLStyleElement>("style[opti-styles]")?.sheet;

        expect(sheet?.cssRules.length).toBe(1);
        expect(sheet?.cssRules[0]?.cssText).toContain("color: red");
        expect(sheet?.cssRules[0]?.cssText).toContain("background-color: blue");
    });

    it("should remove CSS properties when given null", () => {
        document.$css("div", {
            color: "red",
            backgroundColor: "blue",
        });

        document.$css("div", {
            color: null,
        });

        const sheet = document.querySelector<HTMLStyleElement>("style[opti-styles]")?.sheet;
        const rule = sheet?.cssRules[0];

        expect(rule).toBeInstanceOf(CSSStyleRule);

        expect((rule as CSSStyleRule).style.getPropertyValue("color")).toBe("");
        expect((rule as CSSStyleRule).style.getPropertyValue("background-color")).toBe("blue");
    });
});

/* Nodes */

describe("Node.#.$parent(): ParentNode??", () => {
    it("should return the direct parent element", () => {
        const parent = document.createElement("div");
        const child = document.createElement("span");
        parent.appendChild(child);
        document.body.appendChild(parent);

        expect(child.$parent()).toBe(parent);
    });
});

describe(`Node.#.$ancestor{
    1<T : Element = Element>("selector"): T??;
    2<T : Node = Node>(+level-): T??;
    3<T : El.HTMLTag>(T): El.HTMLEl<T>??
}`, () => {
    it("should return the closest matching ancestor", () => {
        const ancestor = document.createElement("section");
        const parent = document.createElement("div");
        const child = document.createElement("span");

        ancestor.classList.add("target");
        ancestor.appendChild(parent);
        parent.appendChild(child);
        document.body.appendChild(ancestor);

        expect(child.$ancestor(".target")).toBe(ancestor);
    });

    it("should return null if no matching ancestor", () => {
        const parent = document.createElement("div");
        const child = document.createElement("span");

        parent.appendChild(child);
        document.body.appendChild(parent);

        expect(child.$ancestor("footer")).toBeNull();
    });

    it("should return the direct parent when level is 1", () => {
        const grandparent = document.createElement("div");
        const parent = document.createElement("section");
        const child = document.createElement("span");

        grandparent.appendChild(parent);
        parent.appendChild(child);
        document.body.appendChild(grandparent);

        // level 1 → direct parent
        expect(child.$ancestor(1)).toBe(parent);
    });

    it("should return the grandparent when level is 2", () => {
        const great = document.createElement("article");
        const grandparent = document.createElement("div");
        const parent = document.createElement("section");
        const child = document.createElement("span");

        great.appendChild(grandparent);
        grandparent.appendChild(parent);
        parent.appendChild(child);
        document.body.appendChild(great);

        // level 2 → grandparent
        expect(child.$ancestor(2)).toBe(grandparent);
    });

    it("should return null if the requested level exceeds tree depth", () => {
        const parent = document.createElement("div");
        const child = document.createElement("span");

        parent.appendChild(child);
        document.body.appendChild(parent);

        // Only one ancestor exists; level 2 should be null
        expect(child.$ancestor(100)).toBeNull();
    });

    it("should return the node itself when level is 0", () => {
        const node = document.createElement("div");
        document.body.appendChild(node);

        // level 0 → the node itself
        expect(node.$ancestor(0)).toBe(node);
    });

    it("should return the closest ancestor of a text node", () => {
        const ancestor = document.createElement("section");
        const parent = document.createElement("div");
        const child = document.createTextNode("span");

        ancestor.classList.add("target");
        ancestor.appendChild(parent);
        parent.appendChild(child);
        document.body.appendChild(ancestor);

        expect(child.$ancestor(1)).toBe(parent);
    });

    it("should return the ancestor of an element", () => {
        const ancestor = document.createElement("section");
        const child = document.createElement("span");

        ancestor.classList.add("target");
        ancestor.appendChild(child);
        document.body.appendChild(ancestor);

        expect(ancestor.$ancestor(".target")).toBe(ancestor);
    });

    it("should find the closest matching ancestor of a text node", () => {
        const ancestor = document.createElement("section");
        const parent = document.createElement("div");
        const child = document.createTextNode("Hello");

        ancestor.classList.add("target");
        ancestor.appendChild(parent);
        parent.appendChild(child);
        document.body.appendChild(ancestor);

        expect(child.$ancestor(".target")).toBe(ancestor);
    });
});

describe("Node.$children(): Arr<ChildNode>", () => {
    it("should return all element children", () => {
        const parent = document.createElement("div");
        const child1 = document.createElement("p");
        const child2 = document.createElement("span");

        parent.appendChild(child1);
        parent.appendChild(child2);
        document.body.appendChild(parent);

        const children = parent.$children();
        expect(children).toBeDefined();
        expect(children).toContain(child1);
        expect(children).toContain(child2);
        expect(children?.length).toBe(2);
    });
});

describe(`Node.$siblings{
    1(inclusive: false?): Arr<ChildNode>;
    2(inclusive: true): Arr.Present<ChildNode>;
}`, () => {
    it("should return all siblings excluding self", () => {
        const parent = document.createElement("div");
        const child1 = document.createElement("span");
        const child2 = document.createElement("a");

        parent.appendChild(child1);
        parent.appendChild(child2);
        document.body.appendChild(parent);

        const siblings = child1.$siblings();
        expect(siblings).toContain(child2);
        expect(siblings).not.toContain(child1);
    });

    it("should return all siblings including itself when inclusive is set to true", () => {
        const parent = document.createElement("div");
        const child1 = document.createElement("span");
        const child2 = document.createElement("a");

        parent.appendChild(child1);
        parent.appendChild(child2);
        document.body.appendChild(parent);

        const siblings = child1.$siblings(true);
        expect(siblings).toContain(child2);
        expect(siblings).toContain(child1);
    });

    it("should handle elements that have no parent and therefore no siblings", () => {
        const el1 = document.createElement("div");
        const el2 = document.createElement("span");

        expect(el1.$siblings()).toBeNull();
        expect(el2.$siblings()).toBeNull();
        expect(document.$siblings()).toBeNull();
    });

    it("should handle elements that have no parents, using the inclusive option", () => {
        const el1 = document.createElement("div");
        const el2 = document.createElement("span");

        expect(el1.$siblings(true)).toStrictEqual([el1]);
        expect(el2.$siblings(true)).toStrictEqual([el2]);
        expect(document.$siblings(true)).toStrictEqual([document]);
    });
});

describe(`Node.#.\${
    1<K : El.HTMLTagFine>(K): El.HTMLEl<K> ??;
    2<K : El.SVGTag>(K): El.SVGEl<K> ??;
    3<K : El.MathMLTag>(K): El.MathMLEl<K> ??;
    !4<K : El.HTMLTagDeprecated>(K): El.HTMLEl<K> ??;
    5<E : Element = HTMLElement>(string): E ??;
}`, () => {
    it("should return the first matching descendant", () => {
        const root = document.createElement("div");
        const match = document.createElement("b");

        root.appendChild(match);
        document.body.appendChild(root);

        expect(root.$("b")).toEqual(match);
    });

    it("should return null if no match is found", () => {
        const root = document.createElement("div");
        document.body.appendChild(root);

        expect(root.$("section")).toBeNull();
    });

    it("should support complex selectors", () => {
        const inner = document.createElement("p");
        const outside = document.createElement("div");

        outside.appendChild(inner);
        document.body.appendChild(outside);

        inner.className = "x";
        inner.id = "outsider";
        inner.setAttribute("data-test", "testing");

        expect(outside.$(".x#outsider[data-test=testing]")).toBe(inner);
        expect(outside.$(".x#outsider[data-test=wrong]")).toBeNull();
    });

    it("should error out and tell users that commas are not allowed", () => {
        expect(() => document.$("div, p")).toThrow(
            new SyntaxError("Invalid query selector: commas are not allowed in query selectors that can only select 1 element")
        );
    });
});

describe(`Node.#.$\${
    1<K : El.HTMLTagFine>(K): Arr<El.HTMLEl<K>>;
    2<K : El.SVGTag>(K): Arr<El.SVGEl<K>>;
    3<K : El.MathMLTag>(K): Arr<El.MathMLEl<K>>;
    !4<K : El.HTMLTagDeprecated>(K): Arr<El.HTMLEl<K>>;
    5<E : Element = HTMLElement>(string): Arr<E>;
}`, () => {
    it("should return all matching descendants", () => {
        const root = document.createElement("div");
        const em1 = document.createElement("em");
        const em2 = document.createElement("em");

        root.appendChild(em1);
        root.appendChild(em2);
        document.body.appendChild(root);

        const found = root.$$("em");
        expect(found).toBeDefined();
        expect(found).toContain(em1);
        expect(found).toContain(em2);
        expect(found?.length).toBe(2);
    });

    it("should return null if no elements match", () => {
        const root = document.createElement("div");
        document.body.appendChild(root);

        const found = root.$$("footer");
        expect(found).toBeNull();
    });

    it("should support more advanced selectors", () => {
        const root = document.createElement("div");
        const em1 = document.createElement("em");
        const em2 = document.createElement("em");

        em1.id = "child1";
        em1.className = "target";
        em1.setAttribute("data-test", "testing");
        em2.id = "child2";
        em2.className = "target";
        em2.setAttribute("data-test", "testing");

        root.appendChild(em1);
        root.appendChild(em2);
        document.body.appendChild(root);

        const found = root.$$(".target#child1[data-test=testing], .target#child2[data-test=testing]");

        expect(found).toBeDefined();
        expect(found).toContain(em1);
        expect(found).toContain(em2);
        expect(found?.length).toBe(2);
    });
});

/* Elements */

describe(`Element.#.$txt{
    1(mod("text") => string);
    2(..."text");
    3(): string
}`, () => {
    let element: Element;

    beforeEach(() => {
        element = document.createElement("div");
    });

    it("should set text content", () => {
        element.$txt("Test");
        expect(element.textContent).toBe("Test");
    });

    it("should get text content", () => {
        element.textContent = "Hello";
        expect(element.$txt()).toBe("Hello");
    });

    it("should be able to set the content based on a function", () => {
        element.textContent = "Hello";
        element.$txt((original) => original + "_World");
        expect(element.textContent).toBe("Hello_World");
    });
});

describe(`Element.#.$html{
    1("html");
    2(): string;
}`, () => {
    let element: Element;

    beforeEach(() => {
        element = document.createElement("div");
    });

    it("should set inner HTML content", () => {
        element.$html("<p>Hello</p>");
        expect(element.innerHTML).toBe("<p>Hello</p>");
    });

    it("should be able to get html content", () => {
        element.innerHTML = "<p>Hello</p>";
        expect(element.$html()).toBe("<p>Hello</p>");
    });
});

describe(`Element.#.$addClass(..."classes");`, () => {
    let element: Element;

    beforeEach(() => {
        element = document.createElement("div");
    });

    it("should add a class to the element", () => {
        element.$addClass("test-class");
        expect(element.classList.contains("test-class")).toBeTruthy();
    });
});

describe(`Element.#.$removeClass(..."classes");`, () => {
    let element: Element;

    beforeEach(() => {
        element = document.createElement("div");
        element.classList.add("test-class");
    });

    it("should remove a class from the element", () => {
        element.$removeClass("test-class");
        expect(element.classList.contains("test-class")).toBeFalsy();
    });
});

describe(`Element.#.$toggleClass(..."classes");`, () => {
    let element: Element;

    beforeEach(() => {
        element = document.createElement("div");
    });

    it("should toggle a class on the element", () => {
        element.$toggleClass("test-class");
        expect(element.classList.contains("test-class")).toBeTruthy();
        element.$toggleClass("test-class");
        expect(element.classList.contains("test-class")).toBeFalsy();
    });
});

describe(`Element.#.$hasClass("class"): boolean`, () => {
    let element: Element;

    beforeEach(() => {
        element = document.createElement("div");
    });

    it("should return true if the element has the specified class", () => {
        element.classList.add("test-class");
        expect(element.$hasClass("test-class")).toBeTruthy();
    });

    it("should return false if the element does not have the specified class", () => {
        expect(element.$hasClass("test-class")).toBeFalsy();
    });
});

describe(`Element.#.$copy{
    1<T : Element>(@T, !children?): T;
    2<T : Element>(@T, ElementCopyOptions): T;
}`, () => {
    const el = document.createElement("div");
    const child1 = document.createElement("p");
    const child2 = document.createElement("p");

    beforeAll(() => {
        child1.className = "child1";
        child2.className = "child2";
        el.innerHTML = "<p>Text</p>";
        el.title = "My Title";
        el.role = "text";
        el.ariaChecked = "true";
        el.hidden = true;
        el.tabIndex = 1;
        el.className = "two";
        el.style.display = "none";
        el.style.color = "red";
        el.dataset["id"] = "one";
        el.dataset["name"] = "MyName";
        el.append(child1, child2);
    });

    it("should be able to copy an element's basic properties", () => {
        const copy = el.$copy();

        expect(copy).toMatchObject<Partial<HTMLElement>>({
            tagName: "DIV",
            title: "My Title",
            role: "text",
            ariaChecked: "true",
            hidden: true,
            tabIndex: 1,
            className: "two"
        });

        expect(copy.style).toMatchObject({
            display: "none",
            color: "red"
        });

        expect(copy.dataset).toMatchObject({
            id: "one",
            name: "MyName"
        });
    });

    it("should preserve special element properties when copying", () => {
        type Combo<T> = [T, T | null];

        const input: Combo<HTMLInputElement> = [document.createElement("input"), null];
        const link: Combo<HTMLAnchorElement> = [document.createElement("a"), null];
        const img: Combo<HTMLImageElement> = [document.createElement("img"), null];
        const select: Combo<HTMLSelectElement> = [document.createElement("select"), null];
        const option: Combo<HTMLOptionElement> = [document.createElement("option"), null];

        input[0].value = "Some input";
        input[0].placeholder = "Input placeholder";
        input[0].disabled = true;

        link[0].href = "https://example.org";
        img[0].src = "https://example.org/image";

        select[0].value = "b";
        select[0].innerHTML = `
            <option value="a">A</option>
            <option value="b" selected>B</option>
        `;

        option[0].value = "c";
        option[0].selected = true;

        input[1] = input[0].$copy();
        link[1] = link[0].$copy();
        img[1] = img[0].$copy();
        select[1] = select[0].$copy();
        option[1] = option[0].$copy();

        expect(input[1]).toMatchObject<Partial<HTMLInputElement>>({
            value: "Some input",
            placeholder: "Input placeholder",
            disabled: true
        });

        expect(link[1].href).toContain("https://example.org");
        expect(img[1].src).toContain("https://example.org/image");

        expect(select[1]).toMatchObject<Partial<HTMLSelectElement>>({
            value: "b",
            selectedIndex: 1
        });

        expect(option[1]).toMatchObject<Partial<HTMLOptionElement>>({
            value: "c",
            selected: true
        });

    });

    it("should be able to copy over children", () => {
        const copy = el.$copy(true);

        el.click();
        copy.click();

        expect(copy.children[1]).toHaveClass("child1");
        expect(copy.children[2]).toHaveClass("child2");
    });

    it("should support the object options", () => {
        const copy = el.$copy({
            fallbackId: "fallback",
            copyAttributes: false,
            copyChildren: true
        });

        el.click();
        copy.click();

        expect(copy.children[1]).toHaveClass("child1");
        expect(copy.children[2]).toHaveClass("child2");
        expect(copy.attributes).not.toEqual(el.attributes);
    });

    it("should support using all options using copyAll", () => {
        const copy = el.$copy({ copyAll: true });
        
        expect(copy).toMatchObject<Partial<HTMLElement>>({
            tagName: "DIV",
            title: "My Title",
            role: "text",
            ariaChecked: "true",
            hidden: true,
            tabIndex: 1,
            className: "two"
        });

        expect(copy.style).toMatchObject({
            display: "none",
            color: "red"
        });

        expect(copy.dataset).toMatchObject({
            id: "one",
            name: "MyName"
        });

        expect(copy.children[1]).toHaveClass("child1");
        expect(copy.children[2]).toHaveClass("child2");
        expect(copy.attributes).toEqual(el.attributes);
    });

    it("should copy all, even when other copy options are false", () => {
        const copy = el.$copy({
            copyStyles: false,
            copyChildren: false,
            copyAttributes: false,
            copyAll: true
        });
        
        expect(copy).toMatchObject<Partial<HTMLElement>>({
            tagName: "DIV",
            title: "My Title",
            role: "text",
            ariaChecked: "true",
            hidden: true,
            tabIndex: 1,
            className: "two"
        });

        expect(copy.style).toMatchObject({
            display: "none",
            color: "red"
        });

        expect(copy.dataset).toMatchObject({
            id: "one",
            name: "MyName"
        });

        expect(copy.children[1]).toHaveClass("child1");
        expect(copy.children[2]).toHaveClass("child2");
        expect(copy.attributes).toEqual(el.attributes);
    });

    it("should complain when an element with a ID is copied without a fallback ID", () => {
        let error: unknown;
        el.id = "id";

        try {
            el.$copy(true);
        } catch (e) {
            error = e;
        }

        expect(error).toBeInstanceOf(CopyError);
    });

    it("should throw when copying an element with an ID and no fallback ID is provided", () => {
        el.id = "some-id";
        expect(() => void el.$copy()).toThrow(Error);
    });

    it("should not throw when copying an element with an ID and a fallback ID is provided", () => {
        el.id = "some-id";
        expect(() => void el.$copy({ fallbackId: "another-id" })).not.toThrow();
        expect(el.id).toBe("some-id");
    });

    it("should use the fallback ID when copying an element with an ID", () => {
        el.id = "some-id";
        expect(el.$copy({ fallbackId: "another-id" }).id).toBe("another-id");
        expect(el.id).toBe("some-id");
    });

    afterEach(() => {
        el.id = "";
    });
});

describe(`Element.#.attr{
    1<K : keyof this>(K): this[K];
    2<K : keyof this>(K, value: this[K]??);
}`, () => {
    it("should get and set attributes on different elements", () => {
        const anchor = document.createElement("a");
        anchor.$attr("href", "/page");
        expect(anchor.$attr("href")).toContain("/page");

        const input = document.createElement("input");
        input.$attr("value", "hello");
        expect(input.$attr("value")).toBe("hello");
        input.$attr("checked", true);
        expect(input.$attr("checked")).toBe(true);

        const button = document.createElement("button");
        button.$attr("disabled", true);
        expect(button.$attr("disabled")).toBe(true);

        const image = document.createElement("img");
        image.$attr("alt", "A picture");
        expect(image.$attr("alt")).toBe("A picture");

        const form = document.createElement("form");
        form.$attr("method", "post");
        expect(form.$attr("method")).toBe("post");

        const textarea = document.createElement("textarea");
        textarea.$attr("rows", 5);
        expect(textarea.$attr("rows")).toBe(5);

        const select = document.createElement("select");
        select.$attr("multiple", true);
        expect(select.$attr("multiple")).toBe(true);

        const video = document.createElement("video");
        video.$attr("controls", true);
        expect(video.$attr("controls")).toBe(true);

        const canvas = document.createElement("canvas");
        canvas.$attr("width", 640);
        expect(canvas.$attr("width")).toBe(640);

        const label = document.createElement("label");
        label.$attr("htmlFor", "username");
        expect(label.$attr("htmlFor")).toBe("username");

        const progress = document.createElement("progress");
        progress.$attr("max", 100);
        expect(progress.$attr("max")).toBe(100);
    });
});

/* HTMLElements */

describe(`HTMLElement.#.$css{
    1(CSS.PropertyName, value: string | number | null);
    2(CSS.PropertyName): string | number | null;
    3("key"): string | number | null;
    4(CSS.Object);
    5(): CSS.Object
}`, () => {
    let element: HTMLElement;

    beforeEach(() => {
        element = document.createElement("div");
        document.body.append(element);
    });

    afterEach(() => {
        element.remove();
    });

    it("should be able to apply CSS styles to the element", () => {
        element.$css({ color: "red" });
        expect(element.style.color).toBe("red");

        element.$css("color", "green");
        expect(element.style.color).toBe("green");
    });

    it("should be able to get all the styles from an element", () => {
        element.style.color = "red";
        element.style.backgroundColor = "green";
        element.style.fontWeight = "300";

        const style = element.$css();

        expect(style.color).toBe("red");
        expect(style.backgroundColor).toBe("green");
        expect(style.fontWeight).toBeOneOf([300, "300"]);
    });

    it("should be able to return single values", () => {
        element.style.color = "red";
        element.style.backgroundColor = "green";
        element.style.fontWeight = "300";

        expect(element.$css("color")).toBe("red");
        expect(element.$css("backgroundColor")).toBe("green");
        expect(element.$css("fontWeight")).toBe(300);
    });

    it("should be able to handle values that could be 0 accordingly", () => {
        element.style.opacity = "0";
        element.style.width = "0px";

        expect(element.$css("opacity")).toBe(0);
        expect(element.$css("width")).toBe(0);
    });

    it("should be able to handle invalid cases", () => {
        const original = window.getComputedStyle(element);
        element.$css("accentColor", "nothing");
        element.$css("color", 12);
        const computed = window.getComputedStyle(element);
        expect(computed.accentColor).toBeOneOf([original.accentColor, "rgba(0, 0, 0, 0)"]);
        expect(computed.color).toBeOneOf([original.color, "rgba(0, 0, 0, 0)"]);
    });

    it("should be able to reset the css value when null is provided", () => {
        element.style.color = "red";
        element.style.width = "100px";

        expect(element.style.color).toBe("red");
        expect(element.style.width).toBe("100px");

        element.$css("color", null);
        element.$css("width", null);

        expect(element.style.color).toBe("");
        expect(element.style.width).toBe("");
    });

    it("should be able to reset the css value when null is provided in an object", () => {
        element.style.color = "red";
        element.style.width = "100px";

        expect(element.style.color).toBe("red");
        expect(element.style.width).toBe("100px");

        element.$css({
            color: null,
            width: null
        });

        expect(element.style.color).toBe("");
        expect(element.style.width).toBe("");
    });
});

describe("HTMLElement.#.$show();", () => {
    let element: HTMLElement;

    beforeEach(() => {
        element = document.createElement("div");
    });

    it("should show the element", () => {
        element.style.visibility = 'hidden';
        element.$show();
        expect(element.style.visibility).toBe("visible");
    });
});

describe("HTMLElement.#.$hide();", () => {
    let element: HTMLElement;

    beforeEach(() => {
        element = document.createElement("div");
    });

    it("should hide the element", () => {
        element.$show(); // first show
        element.$hide();
        expect(element.style.visibility).toBe("hidden");
    });
});

describe("HTMLElement.#.$toggle();", () => {
    let element: HTMLElement;

    beforeEach(() => {
        element = document.createElement("div");
        element.style.visibility = "visible";
    });

    it("should toggle the visibility of the element", () => {
        element.$toggle();
        expect(element.style.visibility).toBe("hidden");
        element.$toggle();
        expect(element.style.visibility).toBe("visible");
    });
});

describe("HTMLFormElement.#.$serialize(): string", () => {
    let el: HTMLFormElement;

    beforeEach(() => {
        el = document.createElement("form");
        document.body.append(el); // just in case serialization needs to be in DOM
    });

    afterEach(() => {
        el.remove(); // clean that up like a pro
    });

    it("should return empty string for empty form", () => {
        expect(el.$serialize()).toBe("");
    });

    it("should serialize single input", () => {
        const input = document.createElement("input");
        input.name = "username";
        input.value = "john";
        el.append(input);
        expect(el.$serialize()).toBe("username=john");
    });

    it("should serialize multiple inputs", () => {
        el = document.createElement("form");

        const user = document.createElement("input");
        user.name = "user";
        user.value = "john";

        const age = document.createElement("input");
        age.name = "age";
        age.value = "15";

        el.append(user, age);
        expect(el.$serialize()).toBe("user=john&age=15");
    });

    it("should skip inputs without name", () => {
        const skip = document.createElement("input");
        skip.value = "npc";

        const keep = document.createElement("input");
        keep.name = "real";
        keep.value = "W";

        el.append(skip, keep);
        expect(el.$serialize()).toBe("real=W");
    });

    it("should only serialize checked checkboxes", () => {
        const cb1 = document.createElement("input");
        cb1.type = "checkbox";
        cb1.name = "sub";
        cb1.value = "yes";
        cb1.checked = true;

        const cb2 = document.createElement("input");
        cb2.type = "checkbox";
        cb2.name = "sub";
        cb2.value = "no";
        cb2.checked = false;

        el.append(cb1, cb2);
        expect(el.$serialize()).toBe("sub=yes");
    });

    it("should only include selected radio", () => {
        const r1 = document.createElement("input");
        r1.type = "radio";
        r1.name = "plan";
        r1.value = "basic";

        const r2 = document.createElement("input");
        r2.type = "radio";
        r2.name = "plan";
        r2.value = "premium";
        r2.checked = true;

        el.append(r1, r2);
        expect(el.$serialize()).toBe("plan=premium");
    });

    it("should URL-encode keys and values", () => {
        const input = document.createElement("input");
        input.name = "user name";
        input.value = "bro ski";

        el.append(input);
        expect(el.$serialize()).toBe("user%20name=bro%20ski");
    });
});

describe("HTMLInputElement.#.$val: InputValueAccessor", () => {
    let el: HTMLInputElement;

    beforeEach(() => {
        el = document.createElement("input");
    });

    describe(".asString(): string", () => {
        it("should return an empty string for empty inputs", () => {
            expect(el.$val.asString()).toBe("");
        });

        it("should return the input's value", () => {
            el.value = "Hello";

            expect(el.$val.asString()).toBe("Hello");
        });
    });

    describe(".asNumber(): number | null", () => {
        it("should return null for non-numeric inputs", () => {
            el.value = "Hello";

            expect(el.$val.asNumber()).toBeNull();
        });

        it("should return a number for numeric inputs", () => {
            el.type = "number";
            el.value = "42";

            expect(el.$val.asNumber()).toBe(42);
        });

        it("should return null for empty inputs", () => {
            el.type = "number";

            expect(el.$val.asNumber()).toBeNull();
        });
    });

    describe(".asBoolean(): boolean | null", () => {
        it.each([
            ["true", true],
            ["1", true],
            ["false", false],
            ["0", false]
        ])("should parse %s as %s", (value, expected) => {
            el.value = value;

            expect(el.$val.asBoolean()).toBe(expected);
        });

        it("should return the checked state for checkboxes", () => {
            el.type = "checkbox";
            el.checked = true;

            expect(el.$val.asBoolean()).toBe(true);

            el.checked = false;

            expect(el.$val.asBoolean()).toBe(false);
        });

        it("should return the checked state for radio buttons", () => {
            el.type = "radio";
            el.checked = true;

            expect(el.$val.asBoolean()).toBe(true);
        });

        it("should return null for unrecognised values", () => {
            el.value = "Hello";

            expect(el.$val.asBoolean()).toBeNull();
        });
    });

    describe(".asDate(): Date | null", () => {
        it("should return null for non-date inputs", () => {
            el.value = "Hello";

            expect(el.$val.asDate()).toBeNull();
        });

        it("should return a Date for date inputs", () => {
            el.type = "date";
            el.value = "2026-12-22";

            expect(el.$val.asDate()).toBeInstanceOf(Date);
            expect(el.$val.asDate()?.toISOString()).toContain("2026-12-22");
        });

        it.each([
            ["12:30", 12, 30, 0, 0],
            ["12:30:45", 12, 30, 45, 0],
            ["12:30:45.500", 12, 30, 45, 500],
            ["12:30:00.250", 12, 30, 0, 250],
            ["00:00", 0, 0, 0, 0]
        ])("should parse time value %s", (value, h, m, s, ms) => {
            el.type = "time";
            el.value = value;

            const date = el.$val.asDate();

            expect(date).toBeInstanceOf(Date);
            expect(date?.getHours()).toBe(h);
            expect(date?.getMinutes()).toBe(m);
            expect(date?.getSeconds()).toBe(s);
            expect(date?.getMilliseconds()).toBe(ms);
        });

        it("should parse time inputs", () => {
            el.type = "time";
            el.value = "12:30";

            const date = el.$val.asDate();

            expect(date).toBeInstanceOf(Date);
            expect(date?.getHours()).toBe(12);
            expect(date?.getMinutes()).toBe(30);
        });
    });

    describe(".inferred(): string | number | boolean | Date", () => {
        it("should infer dates", () => {
            el.type = "date";
            el.value = "2026-12-22";

            expect(el.$val.inferred()).toBeInstanceOf(Date);
        });

        it("should infer numbers", () => {
            el.type = "number";
            el.value = "42";

            expect(el.$val.inferred()).toBe(42);
        });

        it("should infer booleans", () => {
            el.value = "true";

            expect(el.$val.inferred()).toBe(true);
        });

        it("should fall back to strings", () => {
            el.value = "Hello";

            expect(el.$val.inferred()).toBe("Hello");
        });
    });

    describe(".type: string", () => {
        it.each([
            ["date", "2026-12-22", "date"],
            ["number", "42", "number"],
            ["text", "true", "boolean"],
            ["text", "false", "boolean"],
            ["text", "1", "boolean"],
            ["text", "0", "boolean"],
            ["text", "Hello", "string"]
        ] as const)("should infer %s input value %s as %s", (inputType, value, expected) => {
            el.type = inputType;
            el.value = value;

            expect(el.$val.type).toBe(expected);
        });
    });
});


describe("HTMLElement.#.$isVisible: boolean", () => {
    beforeAll(() => {
        const styles = document.createElement("style");
        styles.innerHTML = `
      footer, div, section, article, header { display: block; }
      span, a, b, i { display: inline; }
      body { margin: 8px; }
      * { opacity: 1; visibility: visible; }
    `;
        document.head.appendChild(styles);
    });

    afterAll(() => {
        document.head.innerHTML = "";
    });

    beforeEach(() => {
        document.body.innerHTML = "";
    });

    it("should return true for normally created and appended elements", () => {
        const el1 = document.createElement("footer");
        const el2 = document.createElement("div");

        document.body.append(el1, el2);

        expect(el1.$isVisible).toBe(true);
        expect(el2.$isVisible).toBe(true);
    });

    it("should return false when visibility is set to hidden or display is set to none", () => {
        const el1 = document.createElement("footer");
        const el2 = document.createElement("div");

        document.body.append(el1, el2);

        el1.style.visibility = "hidden";
        el2.style.display = "none";

        expect(el1.$isVisible).toBe(false);
        expect(el2.$isVisible).toBe(false);
    });

    it("should return false when the element isn't in the DOM", () => {
        const el1 = document.createElement("footer");
        const el2 = document.createElement("div");

        expect(el1.$isVisible).toBe(false);
        expect(el2.$isVisible).toBe(false);
    });

    it("should return false when the opacity of elements is set to 0", () => {
        const el1 = document.createElement("footer");
        const el2 = document.createElement("div");

        el1.style.opacity = "0";
        el2.style.opacity = "0";

        expect(el1.$isVisible).toBe(false);
        expect(el2.$isVisible).toBe(false);
    });
});

/* NodeList and HTMLCollection */

describe("group NodeList.#", () => {
    let nodeList: NodeListOf<Element>;
    beforeEach(() => {
        const div1 = document.createElement("div");
        const div2 = document.createElement("div");
        document.body.append(div1);
        document.body.append(div2);
        div1.classList.add("item");
        div2.classList.add("item");
        nodeList = document.querySelectorAll("div");
    });

    describe(`.$addClass("class");`, () => {
        it("should add the class to each element", () => {
            nodeList.$addClass("new-class");
            expect(nodeList[0]?.classList.contains("new-class")).toBe(true);
            expect(nodeList[1]?.classList.contains("new-class")).toBe(true);
        });
    });

    describe(`.$removeClass("class");`, () => {
        it("should remove the class from each element", () => {
            nodeList.$removeClass("item");
            expect(nodeList[0]?.classList.contains("item")).toBe(false);
            expect(nodeList[1]?.classList.contains("item")).toBe(false);
        });
    });

    describe(`.$toggleClass("class");`, () => {
        it("should toggle the class of each element", () => {
            nodeList.$toggleClass("item");
            expect(nodeList[0]?.classList.contains("item")).toBe(false);
            expect(nodeList[1]?.classList.contains("item")).toBe(false);

            nodeList.$toggleClass("item");
            expect(nodeList[0]?.classList.contains("item")).toBe(true);
            expect(nodeList[1]?.classList.contains("item")).toBe(true);
        });
    });
});

describe("group HTMLCollection.#", () => {
    let htmlCollection: HTMLCollectionOf<HTMLDivElement>;

    beforeEach(() => {
        const div1 = document.createElement("div");
        const div2 = document.createElement("div");
        document.body.append(div1);
        document.body.append(div2);
        div1.classList.add("item");
        div2.classList.add("item");
        htmlCollection = document.getElementsByTagName("div");
    });

    describe(`.$addClass(class)`, () => {
        it("should add the class to each element", () => {
            htmlCollection.$addClass("new-class");
            expect(htmlCollection[0]?.classList.contains("new-class")).toBeTruthy();
            expect(htmlCollection[1]?.classList.contains("new-class")).toBeTruthy();
        });
    });

    describe(`.$removeClass(class)`, () => {
        it("should remove the class from each element", () => {
            htmlCollection.$removeClass("item");
            expect(htmlCollection[0]?.classList.contains("item")).toBeFalsy();
            expect(htmlCollection[1]?.classList.contains("item")).toBeFalsy();
        });
    });

    describe(`.$toggleClass("class");`, () => {
        it("should toggle the class on each element", () => {
            htmlCollection.$toggleClass("item");
            expect(htmlCollection[0]?.classList.contains("item")).toBeFalsy();
            expect(htmlCollection[1]?.classList.contains("item")).toBeFalsy();
            htmlCollection.$toggleClass("item");
            expect(htmlCollection[0]?.classList.contains("item")).toBeTruthy();
            expect(htmlCollection[1]?.classList.contains("item")).toBeTruthy();
        });
    });
});