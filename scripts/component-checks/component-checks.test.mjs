// Fixture tests: each check fails on a bad case and passes on a good one.
//   node --test scripts/component-checks/
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { findUnknownPackages } from './changeset-packages.mjs';
import { findBadDefaults } from './defaults.mjs';
import { compareBaseline, findDuplicates, shrink } from './duplicates.mjs';
import { findDirectCalls, findInternalsViolations } from './internals.mjs';
import { isCompatibilityPath } from './lib.mjs';
import { findUndeclared } from './lazy-declared.mjs';
import { findOrphans } from './orphans.mjs';
import { findUnbalancedStyles } from './style-braces.mjs';

const fixture = (files) => {
  const dir = mkdtempSync(join(tmpdir(), 'war-checks-'));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, 'src', name)), { recursive: true });
    writeFileSync(join(dir, 'src', name), text);
  }
  return join(dir, 'src');
};

const body = (name, v) =>
  `export function ${name}(${v}: number[]) {\n` +
  Array.from({ length: 30 }, (_, i) => `  if (${v}[${i}] > ${i}) ${v}[${i}] = ${v}[${i}] * ${i + 2} + ${i};`).join('\n') +
  `\n  return ${v};\n}\n`;

test('orphans: unreferenced runtime feature file fails, loaded ones and type-only files pass', () => {
  const src = fixture({
    'components/a/war-a.ts': "export const load = () => import('./features/used.js');\n",
    'components/a/features/used.ts': 'export const x = 1;\n',
    'components/a/features/lonely.ts': 'export const y = 2;\n',
    'components/a/features/types.ts': 'export interface T { a: string }\n',
    'components/b/full.ts': "import * as m from './features/viaFull.js';\nexport { m };\n",
    'components/b/features/viaFull.ts': 'export const z = 3;\n',
    'components/b/features/typeOnly.ts': 'export const t = 4;\n',
    'components/b/war-b.ts': "import type * as T from './features/typeOnly.js';\nexport type X = typeof T;\n",
  });
  assert.deepEqual(findOrphans(src).sort(), ['components/a/features/lonely.ts', 'components/b/features/typeOnly.ts']);
});

test('undeclared: features/ folder without static features is flagged', () => {
  const src = fixture({
    'components/ok/war-ok.ts': 'class X { static features = defineFeatures({}); }\n',
    'components/ok/features/a.ts': 'export const a = 1;\n',
    'components/bad/war-bad.ts': 'class Y {}\n',
    'components/bad/features/a.ts': 'export const a = 1;\n',
  });
  assert.deepEqual(findUndeclared(src), ['bad']);
});

test('defaults: shared or frozen constants fail, inline literals pass', () => {
  const good = `static features = defineFeatures({ a: { props: { list: [], map: {}, n: -1, s: 'x', u: undefined }, load: () => import('./f.js') } });`;
  assert.deepEqual(findBadDefaults(good), []);
  const bad = `const EMPTY = [];\nstatic features = defineFeatures({ a: { props: { list: EMPTY, fr: Object.freeze({}), ok: [] }, load: () => import('./f.js') } });`;
  assert.deepEqual(findBadDefaults(bad).map((d) => d.prop), ['list', 'fr']);
});

test('duplicates: identical bodies in two files are found, renamed locals still match, new copies fail the baseline', () => {
  const src = fixture({
    'components/a/a.ts': body('first', 'xs'),
    'components/b/b.ts': body('second', 'ys'),
    'components/c/c.ts': body('third', 'zs'),
    'components/d/d.ts': 'export const small = (a: number) => a + 1;\nexport const small2 = (a: number) => a + 1;\n',
    'components/e/e.test.ts': body('inTest', 'xs'),
  });
  const found = findDuplicates(src);
  const groups = Object.values(found);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].entries.length, 3);
  const [hash] = Object.keys(found);
  // Baseline knows two of the three copies: the third is a NEW duplicate.
  const known = { [hash]: { tokens: groups[0].tokens, entries: groups[0].entries.slice(0, 2) } };
  assert.equal(compareBaseline(found, known).added.length, 1);
  assert.deepEqual(compareBaseline(found, { [hash]: groups[0] }), { added: [], stale: [] });
  assert.equal(compareBaseline({}, { [hash]: groups[0] }).stale.length, 1);
});

test('duplicates: the baseline can shrink but never grows', () => {
  const g = (entries) => ({ tokens: 80, entries });
  const baseline = { h: g(['a.ts::f', 'b.ts::f', 'c.ts::f']) };
  assert.deepEqual(shrink({ h: g(['a.ts::f', 'b.ts::f']) }, baseline), { h: g(['a.ts::f', 'b.ts::f']) });
  assert.deepEqual(shrink({ h: g(['a.ts::f']) }, baseline), {});
  assert.deepEqual(shrink({ h: g(['a.ts::f', 'b.ts::f', 'c.ts::f']), n: g(['x.ts::q', 'y.ts::q']) }, baseline), baseline);
});

test('current code passes every check against the committed baseline', async () => {
  const { checkDefaults } = await import('./defaults.mjs');
  assert.deepEqual(checkDefaults(), []);
});

test('style braces: a rule cut across two literals fails, comments and interpolations pass', () => {
  const src = fixture({
    'components/a/cut.ts': 'export const s = css`.a { color: red;`;\n',
    'components/a/stray.ts': 'export const s = css`} .a { color: red; }`;\n',
    'components/a/fine.ts': 'export const s = css`/* } */ ${tone({ a: 1 })} .a { content: "}"; }`;\n',
  });
  assert.deepEqual(findUnbalancedStyles(src), ['components/a/cut.ts', 'components/a/stray.ts']);
});

test('internals: direct calls are found, helpers and host methods are not', () => {
  const found = findDirectCalls(
    [
      'host.internals?.setFormValue(null);',
      'const i = host.internals; i.setValidity({});',
      'host.internals?.states?.add("on");',
      'function f(x: ElementInternals) { x.reportValidity(); }',
      'host.setValidity({}); field.checkValidity(); if (internals?.setFormValue) {}',
      'setInternalsFormValue(host.internals, null);',
    ].join('\n'),
  );
  assert.deepEqual(found, ['1: setFormValue', '2: setValidity', '3: states', '4: reportValidity']);
});

test('internals: current source has no direct call outside the helpers and the allow list', () => {
  assert.deepEqual(findInternalsViolations(), []);
});

test('a file of re-exports only is a kept import path, not a feature', () => {
  assert.ok(isCompatibilityPath("// old\nexport { a as b } from './c.js';\nexport type {\n  D,\n} from './e.js';\n"));
  assert.ok(!isCompatibilityPath("export { a } from './c.js';\nexport const b = 1;\n"));
});

test('changesets: a package name outside the workspace fails, workspace names pass', () => {
  const root = dirname(
    fixture({
      '../packages/ui/package.json': '{ "name": "@scope/ui" }',
      '../.changeset/good.md': "---\n'@scope/ui': patch\n---\n\ntext: with a colon\n",
      '../.changeset/bad.md': '---\n"@scope/ui-components": minor\n---\n\ntext\n',
      '../.changeset/empty.md': '---\n---\n\ntext\n',
      '../.changeset/README.md': '# notes\n',
    }),
  );
  assert.deepEqual(findUnknownPackages(root), ['.changeset/bad.md: @scope/ui-components']);
});
