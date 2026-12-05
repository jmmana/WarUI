// @vitest-environment node
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';

/** Every thin adapter of GRID-A01-F27, relative to this folder. */
const ADAPTERS = [
  '../../../../react/src/use-war-grid.ts',
  '../../../../vue/src/war-grid.ts',
  '../../../../angular/src/war-grid-view.ts',
  './element.ts',
];

/** Calls that would mean an adapter implements grid behaviour itself. */
const FORBIDDEN_CALLS = new Set([
  'sort',
  'toSorted',
  'filter',
  'createGrid',
  'setSort',
  'toggleSort',
  'setSelection',
  'selectRows',
  'deselectRows',
  'selectAll',
  'setPipeline',
  'setRows',
  'getVisibleRows',
  'getRowModel',
  'applyTransaction',
]);
const ALLOWED_CORE_VALUES = new Set(['createGridAdapter']);

it('adapters contain no sorting, filtering, selection or row model logic', () => {
  const problems: string[] = [];
  for (const path of ADAPTERS) {
    const file = new URL(path, import.meta.url);
    const source = ts.createSourceFile(
      path,
      readFileSync(file, 'utf8'),
      ts.ScriptTarget.Latest,
      true,
    );
    const visit = (node: ts.Node): void => {
      if (ts.isCallExpression(node)) {
        const callee = node.expression;
        const name = ts.isIdentifier(callee)
          ? callee.text
          : // `this.sort()` reads an Angular signal input; it is not a sort call.
            ts.isPropertyAccessExpression(callee) &&
              callee.expression.kind !== ts.SyntaxKind.ThisKeyword
            ? callee.name.text
            : '';
        if (FORBIDDEN_CALLS.has(name))
          problems.push(`${path}: calls ${name}()`);
      }
      if (
        ts.isImportDeclaration(node) &&
        ts.isStringLiteral(node.moduleSpecifier) &&
        node.moduleSpecifier.text === '@warlockcode/warui-core'
      ) {
        const bindings = node.importClause?.namedBindings;
        if (bindings && ts.isNamedImports(bindings))
          for (const element of bindings.elements)
            if (
              !element.isTypeOnly &&
              !node.importClause?.isTypeOnly &&
              !ALLOWED_CORE_VALUES.has(element.name.text)
            )
              problems.push(`${path}: imports ${element.name.text}`);
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  expect(problems).toEqual([]);
});
