import { Project } from 'ts-morph';
import { definePlugin, defineRule } from '@oxlint/plugins';
import * as ts from 'typescript';

const project = new Project({
    tsConfigFilePath: './tsconfig.json'
});

const validatedThrows = defineRule({
    meta: {
        type: 'problem',
        messages: {
            mismatchedThrows: `Expected implementation to be able to throw '{{expected}}'. Implementation actually throws '{{actual}}'.`
        },
        schema: []
    },

    create(context) {
        const sourceFile = project.getSourceFile(context.filename);

        // The file must belong to the loaded TypeScript project.
        if (!sourceFile) return {};

        const compilerSourceFile = sourceFile.compilerNode;
        const checker = project.getProgram().compilerObject.getTypeChecker();

        /**
         * Gets the documented throws types from a declaration.
         */
        function getThrowsTypes(declaration: ts.Node): string[] {
            return ts.getJSDocTags(declaration)
                .filter(tag =>
                    tag.tagName.text === 'throws' ||
                    tag.tagName.text === 'exception'
                )
                .map(tag => {
                    const typeExpression = tag.getChildren()
                        .find(child => ts.isJSDocTypeExpression(child));

                    return typeExpression
                        ? typeExpression.getText().replace(/^\{|}$/g, '').trim()
                        : 'unknown';
                })
                .sort();
        }

        /**
         * Gets the types of values thrown by an implementation.
         */
        function getActualThrowsTypes(declaration: ts.Node): string[] {
            const types = new Set<string>();

            function visit(node: ts.Node): void {
                if (
                    node !== declaration &&
                    (
                        ts.isFunctionDeclaration(node) ||
                        ts.isClassDeclaration(node)
                    )
                ) {
                    return;
                }

                if (ts.isThrowStatement(node) && node.expression) {
                    const type = checker.getTypeAtLocation(node.expression);
                    types.add(checker.typeToString(type));
                    return;
                }

                ts.forEachChild(node, visit);
            }

            visit(declaration);

            return [...types].sort();
        }

        /**
         * Gets all declarations belonging to a symbol.
         */
        function getDeclarations(symbol: ts.Symbol): ts.Declaration[] {
            return [...(symbol.getDeclarations() ?? [])];
        }

        // Map TypeScript assignment expressions by their source positions.
        const assignments = new Map<string, ts.BinaryExpression>();

        function visit(node: ts.Node): void {
            if (ts.isBinaryExpression(node)) {
                assignments.set(
                    `${node.getStart()}:${node.getEnd()}`,
                    node
                );
            }

            ts.forEachChild(node, visit);
        }

        visit(compilerSourceFile);

        return {
            AssignmentExpression(node) {
                if (node.left.type !== 'MemberExpression') return;
                if (node.right.type !== 'MemberExpression') return;
                if (node.left.computed || node.right.computed) return;
                if (!node.range) return;

                const assignment = assignments.get(
                    `${node.range[0]}:${node.range[1]}`
                );

                if (!assignment) return;
                if (!ts.isPropertyAccessExpression(assignment.left)) return;
                if (!ts.isPropertyAccessExpression(assignment.right)) return;

                const targetSymbol = checker.getSymbolAtLocation(
                    assignment.left.name
                );

                const implementationSymbol = checker.getSymbolAtLocation(
                    assignment.right.name
                );

                if (!targetSymbol || !implementationSymbol) return;

                // The .d.ts declaration is the source of truth.
                const declarations = getDeclarations(targetSymbol).filter(
                    declaration => declaration.getSourceFile().isDeclarationFile
                );

                const implementations = getDeclarations(implementationSymbol).filter(
                    declaration => !declaration.getSourceFile().isDeclarationFile
                );

                if (!declarations.length || !implementations.length) return;

                const expected = [
                    ...new Set(declarations.flatMap(getThrowsTypes))
                ].sort();

                const actual = [
                    ...new Set(implementations.flatMap(getActualThrowsTypes))
                ].sort();

                if (JSON.stringify(expected) === JSON.stringify(actual)) return;

                context.report({
                    node,
                    messageId: 'mismatchedThrows',
                    data: {
                        expected: expected.join(', ') || '(none)',
                        actual: actual.join(', ') || '(none)'
                    }
                });
            }
        };
    }
});

export default definePlugin({
    meta: { name: "custom-rules" },
    rules: {
        "validated-throws": validatedThrows
    }
});