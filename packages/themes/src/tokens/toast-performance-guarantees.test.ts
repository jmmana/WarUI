// @vitest-environment node

import { readFileSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../../../', import.meta.url));
const dir = join(root, 'packages/components/src/components/toast/');
const source = (name: string) => readFileSync(join(dir, `${name}.ts`), 'utf8');

function relativeImports(name: string): string[] {
  const file = ts.createSourceFile(
    name,
    source(name),
    ts.ScriptTarget.Latest,
    true,
  );
  const found: string[] = [];
  for (const node of file.statements)
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier) &&
      node.moduleSpecifier.text.startsWith('./') &&
      !(ts.isImportDeclaration(node) && node.importClause?.isTypeOnly) &&
      !(ts.isExportDeclaration(node) && node.isTypeOnly)
    )
      found.push(
        node.moduleSpecifier.text.replace(/^\.\//, '').replace(/\.js$/, ''),
      );
  return found;
}

function reachable(entry: string): Set<string> {
  const seen = new Set<string>();
  const visit = (name: string) => {
    if (seen.has(name) || !existsSync(join(dir, `${name}.ts`))) return;
    seen.add(name);
    for (const next of relativeImports(name)) visit(next);
  };
  visit(entry);
  return seen;
}

const gzipSize = (name: string): number => {
  const js = ts.transpileModule(source(name), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      removeComments: true,
    },
  }).outputText;
  return gzipSync(js).length;
};

describe('toast size budget (A11-F01)', () => {
  const table = [
    ...source('toast-budget').matchAll(
      /module: '([\w-]+)',[^]*?optional: (true|false),\s*gzipBudget: (\d+)/g,
    ),
  ];
  it('lists every toast module', () => {
    expect(table.length).toBeGreaterThanOrEqual(28);
  });
  for (const [, name, , budget] of table)
    it(`${name} stays within ${budget} bytes gzip`, () => {
      expect(gzipSize(name!)).toBeLessThanOrEqual(Number(budget));
    });
});

describe('modular entry points (A11-F02, F20)', () => {
  const optional = [
    'toast-axe',
    'toast-fixtures',
    'toast-devtools',
    'toast-governance',
    'toast-at-matrix',
    'toast-test-adapters',
    'toast-matchers',
    'toast-testing',
    'toast-benchmark',
    'toast-perf',
    'toast-lazy',
    'toast-ssr',
    'toast-pool',
    'toast-scheduler',
    'toast-responsive',
    'toast-focus',
    'toast-transitions',
    'war-toast-center',
  ];
  it('keeps optional capabilities out of the store graph', () => {
    const store = reachable('toast-store');
    for (const name of optional) expect(store.has(name), name).toBe(false);
    expect(store.has('war-toaster')).toBe(false);
  });
  it('keeps debug instrumentation out of the toaster graph', () => {
    const toaster = reachable('war-toaster');
    for (const name of [
      'toast-perf',
      'toast-benchmark',
      'toast-devtools',
      'toast-axe',
      'toast-testing',
    ])
      expect(toaster.has(name), name).toBe(false);
  });
  it('marks only elements as side-effectful', () => {
    const pkg = JSON.parse(
      readFileSync(join(root, 'packages/components/package.json'), 'utf8'),
    ) as {
      sideEffects: string[];
    };
    expect(pkg.sideEffects.some((entry) => entry.includes('toast-store'))).toBe(
      false,
    );
  });
});

describe('SSR and worker safe import (A11-F03)', () => {
  it('imports and uses the store without window or document', async () => {
    expect(typeof (globalThis as { window?: unknown }).window).toBe(
      'undefined',
    );
    const store =
      await import('../../../components/src/components/toast/toast-store.ts');
    const handle = store
      .createToaster({ id: 'ssr' })
      .show('From the server', { duration: 0 });
    expect(handle.id).toBeTruthy();
    store.resetWarToast();
  });
});

describe('testing subpath entry points (A13-F20)', () => {
  const pkg = JSON.parse(
    readFileSync(join(root, 'packages/components/package.json'), 'utf8'),
  ) as {
    exports: Record<string, { import: string }>;
  };
  for (const name of ['toast', 'toast-playwright', 'toast-cypress'])
    it(`exposes ./testing/${name} backed by a source file`, () => {
      expect(pkg.exports[`./testing/${name}`]?.import).toBe(
        `./dist/testing-${name}.js`,
      );
      expect(
        existsSync(join(root, `packages/components/src/testing-${name}.ts`)),
      ).toBe(true);
    });
});
