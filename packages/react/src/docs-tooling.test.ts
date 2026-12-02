// @vitest-environment node

import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { renderDocsSpec } from '../../../tools/docs-spec/template.ts';
import type { ElementModel } from '../../../tools/wrapper-gen/model.ts';
import {
  defaultTags,
  parseOnly,
  selectElements,
} from '../../../tools/wrapper-gen/select.ts';

const model = (tag: string): ElementModel => ({
  name: tag,
  tag,
  properties: [],
  events: [],
  slots: [],
  formAssociated: false,
});
const elements = [
  'war-button',
  'war-fixture',
  'war-divider',
  'war-icon-button',
  'war-button-group',
  'war-divider',
].map(model);

test('the package exposes per-component entry points and a side-effect glob', () => {
  const pkg = JSON.parse(
    readFileSync(
      new URL('../../components/package.json', import.meta.url),
      'utf8',
    ),
  ) as { exports: Record<string, unknown>; sideEffects: string[] };
  expect(pkg.exports['./components/*']).toEqual({
    types: './dist/components/*.d.ts',
    import: './dist/components/*.js',
  });
  expect(pkg.exports['.']).toBeDefined();
  expect(pkg.sideEffects).toContain('./dist/components/**/war-*.js');
});

test('wrapper-gen --only parses both forms and is absent by default', () => {
  expect(parseOnly([])).toBeUndefined();
  expect(parseOnly(['--only', 'war-a,war-b', '--only=war-c'])).toEqual([
    'war-a',
    'war-b',
    'war-c',
  ]);
});

test('wrapper-gen generates the allowlist by default and only the requested tags otherwise', () => {
  expect(defaultTags).toEqual(['war-button', 'war-fixture', 'war-icon-button']);
  expect(selectElements(elements, defaultTags).map((e) => e.tag)).toEqual([
    'war-button',
    'war-fixture',
    'war-icon-button',
  expect(defaultTags).toEqual(['war-button', 'war-fixture', 'war-button-group']);
  expect(selectElements(elements, defaultTags).map((e) => e.tag)).toEqual([
    'war-button',
    'war-fixture',
    'war-button-group',
  ]);
  expect(selectElements(elements, ['war-divider']).map((e) => e.tag)).toEqual([
    'war-divider',
  ]);
  expect(() => selectElements(elements, ['war-nope'])).toThrow(/war-nope/);
});

test('the docs spec template renders a Playwright spec and rejects bad names', () => {
  const spec = renderDocsSpec({
    slug: 'divider',
    tag: 'war-divider',
    examples: [['basic', 'separator', 'Section']],
  });
  expect(spec).toContain("['basic', 'separator', 'Section'],");
  expect(spec).toContain('/components/divider/');
  expect(spec).toContain("name: 'war-divider manifest'");
  expect(() =>
    renderDocsSpec({ slug: 'Bad', tag: 'war-divider', examples: [] }),
  ).toThrow();
});

test('the catalog links the first package epics', () => {
  const md = readFileSync(
    new URL('../../../docs/planning/component-catalog.md', import.meta.url),
    'utf8',
  );
  for (const [name, epic] of [
    ['WarDivider', 2569],
    ['WarBadge', 2489],
    ['WarSpinner', 1854],
    ['WarAvatar', 2459],
    ['WarChip', 2519],
  ] as const)
    expect(md).toMatch(new RegExp(`\\| ${name} \\| M\\d\\d \\| #${epic} \\|`));
});
