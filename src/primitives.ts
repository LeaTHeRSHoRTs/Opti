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
    const res = finder.exec(this);

    if (res === null) return this;

    // oxlint-disable-next-line typescript/no-this-alias
    let newString = this;
    for (const capture of res.slice(1)) {
        if (capture !== undefined) {
            newString = newString.replace(capture, "");
        }
    }

    return newString;
}

export function capitalize(this: string): string {
    const m = this.match(/^(\s*)([a-z])/);
    if (!m || m[0] === undefined || m[1] === undefined || m[2] === undefined) {
        return this;
    }

    return m[1] + m[2].toUpperCase() + this.slice(m[0].length);
}

export function contains(this: string, regexp: string | RegExp): boolean {
    return this.search(regexp) !== -1;
}

export function toCase(this: string, format: Str.Case): string {
    const regex = /([\s_-]+)(\S)/g;
    const charRegex = /[\s]+/g;

    switch (format) {
        case "kebab":
            return this.replace(charRegex, "-");
        case "snake":
            return this.replace(charRegex, "_");
        case "dot":
            return this.replace(charRegex, ".");
        case "camel":
            return this.replace(regex, (_, _s, next) => next.toUpperCase());
        case "pascal":
            return this.replace(regex, (_, _s, next) => next.toUpperCase()).replace(
                /^\s*(\S)/,
                (_, first) => first.toUpperCase()
            );
        case "train":
            return this.replace(regex, (_, _s, next) => next.toUpperCase()).replace(
                /^\s*(\S)/,
                (_, first) => first.toUpperCase()
            );
    }
}
