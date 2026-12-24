import { defineConfig } from "vite";

export default defineConfig({
    define: {
        __VERSION__: [1, 0, 0]
    },
    build: {
        lib: {
            entry: "src/index.ts",
            formats: ["es"],
            fileName: "opti"
        },
        outDir: "dist",
        emptyOutDir: true,
        minify: 'oxc',
        rolldownOptions: {
            output: {
                codeSplitting: false,
                minify: {
                    compress: {
                        dropConsole: false,
                        dropDebugger: true
                    },
                    mangle: true,
                    codegen: {
                        removeWhitespace: true
                    }
                }
            }
        }
    }
});
