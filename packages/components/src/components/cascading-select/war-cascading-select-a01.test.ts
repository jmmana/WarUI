import { afterEach, expect, test } from 'vitest';
import { cascadingSelectBuildTree } from './cascading-model.js';
import {
  cascadingSelectAll,
  cascadingSelectClick,
  cascadingSelectMake as make,
  cascadingSelectOption,
  geo,
} from './cascading-test-kit.js';

afterEach(() => document.body.replaceChildren());

test('CASC-A01-F01 shows one column per level of nested options in data order', async () => {
  const el = await make({ open: true });
  expect(cascadingSelectAll(el, '.column')).toHaveLength(1);
  await cascadingSelectClick(el, 'Colombia');
  expect(cascadingSelectAll(el, '.column')).toHaveLength(2);
  await cascadingSelectClick(el, 'Antioquia');
  expect(cascadingSelectAll(el, '.column')).toHaveLength(3);
  const labels = cascadingSelectAll(el, '.column')[1]!.querySelectorAll(
    '.label',
  );
  expect([...labels].map((l) => l.textContent?.trim())).toEqual([
    'Antioquia',
    'Cundinamarca',
  ]);
  el.setOptions([{ value: 'a', label: 'Alpha' }]);
  await el.updateComplete;
  expect(cascadingSelectOption(el, 'Alpha')).toBeTruthy();
});

test('CASC-A01-F02 builds a tree from a flat list and reports orphans and loops', () => {
  const flat = [
    { id: 1, label: 'Root' },
    { id: 2, label: 'Child', pid: 1 },
    { id: 3, label: 'Orphan', pid: 99 },
    { id: 4, label: 'LoopA', pid: 5 },
    { id: 5, label: 'LoopB', pid: 4 },
    { id: 6, label: 'Top', pid: 0 },
  ];
  const tree = cascadingSelectBuildTree(flat, {
    idField: 'id',
    parentField: 'pid',
  });
  expect(tree.roots.map((n) => n.label)).toEqual(['Root']);
  expect(tree.roots[0]!.children[0]!.label).toBe('Child');
  expect(tree.problems.map((p) => p.kind)).toContain('orphan');
  const rooted = cascadingSelectBuildTree(flat, {
    idField: 'id',
    parentField: 'pid',
    rootValue: 0,
  });
  expect(rooted.roots.map((n) => n.label)).toEqual(['Top']);
  const loops = cascadingSelectBuildTree(flat, {
    idField: 'id',
    parentField: 'pid',
  });
  expect(loops.problems.some((p) => p.kind === 'cycle')).toBe(true);
  const dup = cascadingSelectBuildTree([
    { value: 1, label: 'a' },
    { value: 1, label: 'b' },
  ]);
  expect(dup.problems[0]!.kind).toBe('duplicate');
});

test('CASC-A01-F03 maps field names, accessors and reports unknown fields', async () => {
  const api = [{ id: 7, name: 'Seven', kids: [{ id: 8, name: 'Eight' }] }];
  const el = await make(
    { labelField: 'name', valueField: 'id', childrenField: 'kids', open: true },
    api,
  );
  expect(cascadingSelectOption(el, 'Seven')).toBeTruthy();
  const viaFn = cascadingSelectBuildTree(api, {
    labelField: (raw) => String(raw['name']).toUpperCase(),
    valueField: (raw) => raw['id'],
    childrenField: (raw) => raw['kids'],
  });
  expect(viaFn.roots[0]!.label).toBe('SEVEN');
  expect(viaFn.roots[0]!.children[0]!.value).toBe(8);
  const bad = cascadingSelectBuildTree(api, { labelField: 'nope' });
  expect(bad.problems.some((p) => p.kind === 'unknown-field')).toBe(true);
  const boom = cascadingSelectBuildTree(api, {
    labelField: () => {
      throw new Error('x');
    },
  });
  expect(boom.problems.some((p) => p.kind === 'accessor-error')).toBe(true);
});

test('CASC-A01-F04 limits selectable levels and leaf-only mode while still expanding', async () => {
  const el = await make({ leafOnly: true, open: true });
  await cascadingSelectClick(el, 'Colombia');
  expect(el.value).toBeFalsy();
  expect(cascadingSelectAll(el, '.column')).toHaveLength(2);
  const levels = await make({ selectableLevels: [1], open: true });
  await cascadingSelectClick(levels, 'Colombia');
  expect(levels.value).toBeFalsy();
  await cascadingSelectClick(levels, 'Antioquia');
  expect(levels.value).toEqual(['co', 'ant']);
  expect(cascadingSelectAll(levels, '.column')).toHaveLength(3);
});

test('CASC-A01-F10 disabled options cannot be chosen and expose their reason', async () => {
  const el = await make({ open: true });
  const option = cascadingSelectOption(el, 'Disabled land')!;
  expect(option.getAttribute('aria-disabled')).toBe('true');
  expect(option.getAttribute('aria-description')).toBe('Closed');
  option.click();
  await el.updateComplete;
  expect(el.value).toBeFalsy();
  const branch = [
    {
      value: 'b',
      label: 'Locked',
      disabled: true,
      children: [{ value: 'c', label: 'Inner' }],
    },
  ];
  const locked = await make({ open: true, expandDisabled: true }, branch);
  cascadingSelectOption(locked, 'Locked')!.click();
  await locked.updateComplete;
  expect(cascadingSelectAll(locked, '.column')).toHaveLength(2);
  expect(geo.length).toBe(3);
});
