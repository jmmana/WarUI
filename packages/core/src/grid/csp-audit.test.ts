// @vitest-environment node
import { globSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { expect, it } from 'vitest';

it('keeps grid source free of runtime code evaluation', () => {
  const cwd = fileURLToPath(new URL('.', import.meta.url));
  const files = globSync('**/*.ts', {
    cwd,
    exclude: ['**/*.test.ts', '**/*.test-d.ts'],
  });
  const violations: string[] = [];
  for (const file of files) {
    const source = ts.createSourceFile(
      file,
      readFileSync(new URL(file, import.meta.url), 'utf8'),
      ts.ScriptTarget.Latest,
      true,
    );
    function check(node: ts.Node): void {
      if (ts.isCallExpression(node) || ts.isNewExpression(node)) {
        const target = node.expression;
        const name = ts.isIdentifier(target)
          ? target.text
          : ts.isPropertyAccessExpression(target)
            ? target.name.text
            : '';
        const first = node.arguments?.[0];
        if (
          name === 'eval' ||
          name === 'Function' ||
          ((name === 'setTimeout' || name === 'setInterval') &&
            first &&
            ts.isStringLiteralLike(first))
        ) {
          violations.push(
            `${file}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}`,
          );
        }
      }
      ts.forEachChild(node, check);
    }
    check(source);
  }
  expect(violations).toEqual([]);
});
