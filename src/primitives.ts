import call from "./helpers";

//* Number
export function repeat(this: number, iterator: (i: number) => void): void {
    for (let i = 0; i < this; i++) {
        iterator(i);
    }
}

//* Strings
export function remove(this: string, finder: string | RegExp): string {
    return this.replace(finder, "");
}

export function removeCaptured(this: string, finder: RegExp): string {
    const matches = finder.global
        ? this.matchAll(finder)
        : [finder.exec(this)].filter(r => r !== null);

    // oxlint-disable-next-line typescript/no-this-alias
    let newString = this;

    for (const res of matches) {
        for (const capture of res.slice(1)) {
            newString = call(remove, newString, capture);
        }
    }

    return newString;
}

export function capitalize(this: string): string {
    const match = this.match(/^(\s*)([a-z])/);
    if (!match || match[0] === undefined || match[1] === undefined || match[2] === undefined) {
        return this;
    }

    return match[1] + match[2].toUpperCase() + this.slice(match[0].length);
}

export function contains(this: string, regexp: string | RegExp): boolean {
    return this.search(regexp) !== -1;
}

export function toCase(this: string, format: Str.Case): string {
    const normalized = this
        // Separate acronyms from normal words (HTMLButton -> HTML Button)
        .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
        // Separate lowercase/numbers from uppercase (backgroundColor -> background Color)
        .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
        // Normalize existing separators
        .replace(/[\s_-]+/g, " ")
        .trim()
        .toLowerCase()
        .split(" ");

    switch (format) {
        case "kebab":
            return normalized.join('-');
        case "snake":
            return normalized.join("_");
        case "dot":
            return normalized.join(".");
        case "pascal":
            return normalized.map(word => call(capitalize, word)).join("");
        case "train":
            return normalized.map(word => call(capitalize, word)).join("-");
        case "camel":
            return normalized.map((word, i) => i === 0 ? word : call(capitalize, word)).join("");
    }
}
