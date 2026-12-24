# Opti

_Power that's simply there_

[![npm version](https://img.shields.io/npm/v/opti)](https://www.npmjs.com/package/optijs)
[![bundlephobia](https://img.shields.io/bundlephobia/minzip/optijs)](https://bundlephobia.com/result?p=optijs)
[![issues](https://img.shields.io/github/issues/NTH931/opti)](https://github.com/NTH931/opti/issues)

Opti (also known as Opti.js) is a JavaScript and Typescript module that extends the built-in prototypes instead of using imports and wrappers.

## Installation and Usage

### Requirements

- A modern browser supporting ES modules and import maps when using the CDN.
- **Optional:** Node.js and npm for installing Opti's TypeScript declarations through npm.

### JavaScript and TypeScript

Opti can be used directly in the browser through an import map, without requiring a bundler. First, configure an import map to resolve the opti module specifier:

```html
<script type="importmap">
    {
        "imports": {
            "opti": "https://cdn.jsdelivr.net/npm/optijs@1.0.0/+esm"
        }
    }
</script>
```

jsDelivr is used in this example, but any CDN capable of delivering browser-compatible ES modules can be used.

Once configured, Opti can be imported from any module using its package name:

```js
// file.js

import "opti";
```

Opti's functionality is then available through its provided global extensions and utilities. To view a list of utilities, see **[index.d.ts](./types/index.d.ts)**

### TypeScript

Opti also provides TypeScript declarations for its additional types and global extensions.

Import Opti to make its declarations available to the TypeScript compiler:

```ts
import "opti";
```

For example:

```ts
let unknown: placeholder<string, number, boolean>;
const value: int = condition ? 32n : 32;
const elTag: El.HTMLTag = "a";

function myFunc(val: string | number): Future<string, Error> {
    return new Future((res, rej) => {
        if (cond) {
            res("Success");
        } else {
            rej(new Error("Failure"));
        }
    });
}
```
