import type { InterfaceDeclaration } from "ts-morph";
import { Project, SyntaxKind } from "ts-morph";
import declarationText from "../types/index.d.ts?raw";

/**
 * Gets the runtime target associated with an interface name.
 *
 * @param name The name of the interface.
 * @returns The runtime object or prototype associated with the interface.
 */
function getRuntimeTarget(name: string): object | undefined {
    const value = (globalThis as Record<string, any>)[name];

    if (!value) return undefined;

    return typeof value === "function" && value.prototype ? value.prototype : value;
}

it("should implement all declared globals", async () => {
    const project = new Project({
        useInMemoryFileSystem: true
    });

    const declaration = project.createSourceFile("/types/index.d.ts", declarationText);

    const globalBlock = declaration
        .getFirstDescendantByKindOrThrow(SyntaxKind.ModuleDeclaration)
        .getFirstDescendantByKindOrThrow(SyntaxKind.ModuleBlock);

    const globals = globalBlock
        .getStatements()
        .filter(
            (statement) =>
                statement.isKind(SyntaxKind.VariableStatement) ||
                statement.isKind(SyntaxKind.FunctionDeclaration)
        )
        .flatMap((statement) => {
            if (statement.isKind(SyntaxKind.VariableStatement)) {
                return statement.getDeclarations().map((decl) => decl.getName());
            }

            const name = statement.getName();
            return name ? [name] : [];
        });

    await import("../src/index");

    const missing = globals.filter((name) => !(name in globalThis));

    expect(missing).toEqual([]);
});

it("should implement all declared variables and functions in the interfaces", async () => {
    const project = new Project({ useInMemoryFileSystem: true });
    const declaration = project.createSourceFile("/types/index.d.ts", declarationText);

    const globalBlock = declaration
        .getFirstDescendantByKindOrThrow(SyntaxKind.ModuleDeclaration)
        .getFirstDescendantByKindOrThrow(SyntaxKind.ModuleBlock);

    const interfaces = globalBlock
        .getStatements()
        .filter((statement) => statement.isKind(SyntaxKind.InterfaceDeclaration));

    await import("../src/index");

    const missing = interfaces.flatMap((statement) => {
        const name = statement.getName();
        const target = getRuntimeTarget(name);

        if (!target) return [];

        return statement
            .getMembers()
            .filter(
                (member) =>
                    member.isKind(SyntaxKind.MethodSignature) ||
                    member.isKind(SyntaxKind.PropertySignature)
            )
            .filter((member) => !(member.getName() in target))
            .map((member) => `${name}.${member.getName()}`);
    });

    expect([...new Set(missing)]).toEqual([]);
});
