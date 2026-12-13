import { expect, it } from 'vitest';
import {
  CHANGELOG,
  MIGRATIONS,
  apiRows,
  changesBetween,
  compareVersions,
  configSource,
  dataset,
  decodeConfig,
  encodeConfig,
  exportProject,
  filterRows,
  impactOf,
  migrateConfig,
  requiredBump,
  runCodemod,
  syntaxOf,
} from './combo-docs.js';

it('COMB-A14-F05 builds the API reference from the manifest and filters it', () => {
  const rows = apiRows();
  expect(rows.length).toBeGreaterThan(150);
  expect(new Set(rows.map((r) => r.kind))).toContain('event');
  expect(
    filterRows(rows, { kind: 'event' }).every((r) => r.kind === 'event'),
  ).toBe(true);
  expect(filterRows(rows, { search: 'virtual-scroll' }).length).toBeGreaterThan(
    0,
  );
  expect(
    filterRows(rows, { stability: 'experimental' }).length,
  ).toBeGreaterThan(0);
});

it('COMB-A12-F19 one row yields the syntax in every framework', () => {
  const row = apiRows().find((r) => r.name === 'filter-mode')!;
  expect(syntaxOf(row, 'html')).toContain('filter-mode=');
  expect(syntaxOf(row, 'react')).toContain('filterMode={');
  expect(syntaxOf(row, 'vue')).toContain(':filter-mode');
  expect(syntaxOf(row, 'angular')).toContain('[filterMode]');
  const event = apiRows().find((r) => r.kind === 'event')!;
  expect(syntaxOf(event, 'react')).toMatch(/on[A-Z]/);
});

it('COMB-A14-F04 source emits only non-default props and exports a project', () => {
  const config = [
    ['multiple', true],
    ['placeholder', 'Pick'],
    ['size', 'md'],
  ] as const;
  const lean = configSource('react', config, { size: 'md' });
  expect(lean).toBe('<WarComboBox multiple placeholder="Pick"></WarComboBox>');
  expect(
    configSource('react', config, { size: 'md' }, { full: true }),
  ).toContain('size="md"');
  expect(configSource('vue', config, {}, { typed: true })).toContain(
    'lang="ts"',
  );
  const files = exportProject('html', config);
  expect(Object.keys(files)).toEqual(['index.html', 'package.json']);
  expect(files['index.html']).toContain('war-combo-box');
});

it('COMB-A14-F16 the share URL codec round-trips and rejects garbage', () => {
  const config = { multiple: true, label: 'Café ☕', n: 3 };
  const text = encodeConfig(config);
  expect(text).toMatch(/^[\w-]+$/);
  expect(decodeConfig(text)).toEqual(config);
  expect(decodeConfig('%%%')).toBeUndefined();
  expect(decodeConfig(encodeConfig({}))).toEqual({});
  expect(dataset('large')).toHaveLength(10_000);
});

it('COMB-A14-F17 migrates a legacy config using the profile table', () => {
  expect(Object.keys(MIGRATIONS)).toHaveLength(4);
  const r = migrateConfig(
    'select replacement',
    '{"isMulti":true,"allowClear":true,"weird":1}',
  );
  expect(r.attributes).toEqual([
    ['multiple', true],
    ['clearable', true],
  ]);
  expect(r.unmapped).toEqual(['weird']);
  expect(migrateConfig('native select', '{').error).toBe('Not valid JSON');
});

it('COMB-A14-F18 the codemod rewrites deprecated usages and reports a diff', () => {
  const input = '<war-combo-box items="a" show-clear>\n<x selected-item="1">';
  const r = runCodemod('v1-to-v2', input);
  expect(r.output).toBe('<war-combo-box options="a" clearable>\n<x value="1">');
  expect(r.changes.map((c) => c.rule)).toContain('items -> options');
  expect(r.diff).toHaveLength(2);
  expect(runCodemod('v1-to-v2', r.output).changes).toEqual([]);
  expect(() => runCodemod('nope', '')).toThrow('Unknown codemod');
});

it('COMB-A14-F19 the changelog compares versions and derives the semver bump', () => {
  expect(compareVersions('0.10.0', '0.9.0')).toBeGreaterThan(0);
  expect(impactOf('removed')).toBe('major');
  expect(impactOf('fixed')).toBe('patch');
  const range = changesBetween('0.3.0', '0.6.0');
  expect(range.map((c) => c.version)).toEqual(['0.4.0', '0.5.0', '0.6.0']);
  expect(requiredBump(range)).toBe('minor');
  expect(requiredBump(changesBetween('0.5.0', '1.0.0'))).toBe('major');
  expect(requiredBump([])).toBe('none');
  expect(changesBetween('0.0.0', '1.0.0', { type: 'fixed' })).toHaveLength(1);
  expect(CHANGELOG.every((c) => c.version.split('.').length === 3)).toBe(true);
});
