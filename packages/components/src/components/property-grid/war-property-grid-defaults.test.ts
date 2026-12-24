import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid, getRow } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const descriptors = {
  lineWidth: { type: 'number', defaultValue: 1 },
  showLegend: { type: 'boolean', defaultValue: true },
  margin: { type: 'number', defaultValue: 10 },
  note: { defaultValue: undefined },
  title: { type: 'string' },
  ratio: { type: 'number', defaultValue: Number.NaN },
  forced: { hasDefault: false, defaultValue: 1 },
  tags: { defaultValue: ['a'] },
} as const;

const createValue = () => ({
  lineWidth: 1,
  showLegend: true,
  margin: 20,
  note: undefined as unknown,
  title: 'Sales',
  ratio: Number.NaN,
  forced: 2,
  tags: ['a'],
});

const open = async (props: Partial<WarPropertyGrid> = {}) => {
  const value = createValue();
  const grid = await createGrid({
    descriptors,
    value,
    updateStrategy: 'mutate',
    ...props,
  });
  await grid.updateComplete;
  return { grid, value };
};

const set = async (grid: WarPropertyGrid, path: string, value: unknown) => {
  await grid.setValue(path, value);
  await grid.updateComplete;
};

const listen = (grid: WarPropertyGrid, name: string) => {
  const told = vi.fn();
  grid.addEventListener(name, (e) => {
    told((e as CustomEvent<unknown>).detail);
  });
  return told;
};

const getLabel = (grid: WarPropertyGrid, key: string) =>
  getRow(grid, key).querySelector('.label')!;

const getDescription = (grid: WarPropertyGrid, key: string) =>
  getRow(grid, key)
    .querySelector('[part="value"]')!
    .getAttribute('aria-description') ?? '';

describe('war-property-grid declared defaults', () => {
  it('PROP-A15-F01 says which properties declare one, also `undefined`', async () => {
    const { grid, value } = await open();
    expect(grid.getDefaultValue('lineWidth')).toBe(1);
    expect(grid.hasDefault('lineWidth')).toBe(true);
    expect(grid.hasDefault('title')).toBe(false);
    expect(grid.getDefaultValue('title')).toBeUndefined();
    expect(grid.hasDefault('note')).toBe(true);
    expect(grid.hasDefault('forced')).toBe(false);
    expect(value).toEqual(createValue());
  });

  it('PROP-A15-F01 hands out a copy of an object default', async () => {
    const { grid } = await open();
    (grid.getDefaultValue('tags') as string[]).push('b');
    expect(grid.getDefaultValue('tags')).toEqual(['a']);
    expect(descriptors.tags.defaultValue).toEqual(['a']);
  });

  it('PROP-A15-F02 bolds exactly the values away from their default', async () => {
    const { grid } = await open({ highlightNonDefault: true });
    const isBold = (key: string) =>
      getLabel(grid, key).classList.contains('war-pg-nondefault');
    expect(isBold('margin')).toBe(true);
    for (const key of ['lineWidth', 'title', 'ratio', 'note', 'forced', 'tags'])
      expect(isBold(key), key).toBe(false);
    expect(getDescription(grid, 'margin')).toBe('modified from default');
    await set(grid, 'note', 'x');
    expect(isBold('note')).toBe(true);
    grid.highlightNonDefault = false;
    await grid.updateComplete;
    expect(isBold('margin')).toBe(false);
    expect(grid.isNonDefault('margin')).toBe(true);
    expect(grid.getNonDefaultPaths({ format: 'dot' })).toEqual([
      'margin',
      'note',
    ]);
    expect(grid.getNonDefaultPaths()).toEqual([['margin'], ['note']]);
  });

  it('PROP-A15-F02 tells each change of state once', async () => {
    const { grid } = await open();
    const told = listen(grid, 'war-non-default-change');
    await set(grid, 'lineWidth', 3);
    await set(grid, 'lineWidth', 4);
    await set(grid, 'lineWidth', 1);
    await set(grid, 'title', 'Other');
    expect(told.mock.calls).toEqual([
      [{ path: 'lineWidth', nonDefault: true }],
      [{ path: 'lineWidth', nonDefault: false }],
    ]);
  });

  it('PROP-A15-F02 tells the change of a row that the search leaves out', async () => {
    const { grid } = await open();
    const told = listen(grid, 'war-non-default-change');
    grid.search = 'title';
    await grid.updateComplete;
    await set(grid, 'lineWidth', 3);
    expect(told.mock.calls).toEqual([
      [{ path: 'lineWidth', nonDefault: true }],
    ]);
  });
});

describe('war-property-grid dirty state', () => {
  it('PROP-A15-F03 keeps dirty and non-default apart', async () => {
    const { grid, value } = await open({ highlightNonDefault: true });
    expect(grid.isDirty).toBe(false);
    expect(grid.isPathDirty('margin')).toBe(false);
    expect(grid.isNonDefault('margin')).toBe(true);
    await set(grid, 'lineWidth', 2);
    expect(grid.isPathDirty('lineWidth')).toBe(true);
    expect(getLabel(grid, 'lineWidth').className).toContain('war-pg-dirty');
    expect(getDescription(grid, 'lineWidth')).toBe(
      'modified from default, changed',
    );
    expect(grid.getOriginalValue('lineWidth')).toBe(1);
    await set(grid, 'lineWidth', 1);
    expect(grid.isPathDirty('lineWidth')).toBe(false);
    value.tags.push('z');
    expect(grid.getOriginalValue('tags')).toEqual(['a']);
    grid.value = createValue();
    await grid.updateComplete;
    expect(grid.isPathDirty('tags')).toBe(false);
  });

  it('PROP-A15-F03 hides the marks with trackDirty off', async () => {
    const { grid } = await open({ trackDirty: false });
    await set(grid, 'title', 'Other');
    expect(getLabel(grid, 'title').classList.contains('war-pg-dirty')).toBe(
      false,
    );
    expect(getDescription(grid, 'title')).toBe('modified');
    expect(grid.isPathDirty('title')).toBe(true);
  });

  it('PROP-A15-F10 answers before the first draw', () => {
    const grid = document.createElement('war-property-grid');
    expect(grid.isDirty).toBe(false);
    expect(grid.getDirtyPaths()).toEqual([]);
    expect(grid.getNonDefaultPaths()).toEqual([]);
    expect(grid.isPathDirty('a')).toBe(false);
    expect(grid.hasDefault('a')).toBe(false);
  });

  it('PROP-A15-F10 tells transitions once and each new set of paths', async () => {
    const { grid } = await open();
    const dirty = listen(grid, 'war-dirty-change');
    const paths = listen(grid, 'war-dirty-paths-change');
    await set(grid, 'title', 'b');
    await set(grid, 'title', 'c');
    await set(grid, 'lineWidth', 2);
    expect(grid.getDirtyPaths({ format: 'dot' })).toEqual([
      'lineWidth',
      'title',
    ]);
    await set(grid, 'lineWidth', 1);
    await set(grid, 'title', 'Sales');
    expect(dirty.mock.calls).toEqual([[{ dirty: true }], [{ dirty: false }]]);
    expect(
      paths.mock.calls.map(([detail]) => (detail as { paths: string[] }).paths),
    ).toEqual([['title'], ['lineWidth', 'title'], ['title'], []]);
  });

  it('PROP-A15-F11 accepts some paths, then all', async () => {
    const { grid } = await open({ highlightNonDefault: true });
    const told = listen(grid, 'war-changes-accepted');
    await set(grid, 'title', 'b');
    await set(grid, 'lineWidth', 2);
    grid.acceptChanges(['title', 'nope']);
    await grid.updateComplete;
    expect(told).toHaveBeenLastCalledWith({ paths: ['title'] });
    expect(grid.getDirtyPaths({ format: 'dot' })).toEqual(['lineWidth']);
    expect(grid.getOriginalValue('title')).toBe('b');
    grid.acceptChanges();
    await grid.updateComplete;
    expect(told).toHaveBeenLastCalledWith({ paths: ['lineWidth'] });
    expect(grid.isDirty).toBe(false);
    expect(grid.isNonDefault('lineWidth')).toBe(true);
  });

  it('PROP-A15-F11 marks a property dirty until accepted', async () => {
    const { grid } = await open();
    grid.markDirty('title');
    await grid.updateComplete;
    expect(grid.isDirty).toBe(true);
    expect(grid.isPathDirty('title')).toBe(true);
    expect(grid.getDirtyPaths({ format: 'dot' })).toEqual(['title']);
    expect(getLabel(grid, 'title').className).toContain('war-pg-dirty');
    grid.acceptChanges(['title']);
    await grid.updateComplete;
    expect(grid.isDirty).toBe(false);
  });

  it('PROP-A15-F01 resets to a default declared as `undefined`', async () => {
    const { grid, value } = await open();
    await set(grid, 'note', 'x');
    await grid.reset('note');
    expect(value.note).toBeUndefined();
  });
});
