import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const open = async (props: Partial<WarPropertyGrid>) => {
  const value = { a: 1, b: 'x' };
  const grid = await createGrid({ value, updateStrategy: 'mutate', ...props });
  await grid.updateComplete;
  return { grid, value };
};

/** No default: the reset goes back to what was loaded. */
const expectNoDefault = async (grid: WarPropertyGrid, value: { a: number }) => {
  expect(grid.hasDefault('a')).toBe(false);
  await grid.setValue('a', 5);
  await grid.reset('a');
  expect(value.a).toBe(1);
};

describe('war-property-grid: what does not declare a default', () => {
  it('PROP-A15-F01 patchDescriptor with `defaultValue: null` takes it away', async () => {
    const { grid, value } = await open({
      descriptors: { a: { type: 'number', defaultValue: 9 } },
    });
    expect(grid.hasDefault('a')).toBe(true);
    await grid.patchDescriptor('a', { defaultValue: null });
    await grid.updateComplete;
    await expectNoDefault(grid, value);
  });

  it('PROP-A15-F01 a schema property without `default`', async () => {
    const { grid, value } = await open({
      schema: {
        type: 'object',
        properties: { a: { type: 'number' }, b: { type: 'string' } },
      },
    });
    await expectNoDefault(grid, value);
    expect(grid.hasDefault('b')).toBe(false);
  });

  it('PROP-A15-F01 two sources where neither has the key', async () => {
    const { grid, value } = await open({
      descriptors: { a: { label: 'A' } },
      schema: { type: 'object', properties: { a: { type: 'number' } } },
    });
    expect(grid.getResolvedDescriptors()[0]!.label).toBe('A');
    await expectNoDefault(grid, value);
  });
});

describe('war-property-grid: arguments that are not declared', () => {
  const call = (grid: WarPropertyGrid, name: string, ...args: unknown[]) =>
    (Reflect.get(grid, name) as (...all: unknown[]) => unknown).apply(
      grid,
      args,
    );

  it('PROP-A16-F07 goTo ignores them', async () => {
    const { grid, value } = await open({ history: { focusOnUndo: 'row' } });
    await grid.setValue('a', 2, { record: true });
    const focus = vi.spyOn(HTMLElement.prototype, 'focus');
    await grid.goTo(0);
    await grid.updateComplete;
    const usual = focus.mock.calls.length;
    expect(usual).toBeGreaterThan(0);
    await grid.goTo(1);
    await grid.updateComplete;
    focus.mockClear();
    await call(grid, 'goTo', 0, false);
    await grid.updateComplete;
    expect(value.a).toBe(1);
    expect(focus.mock.calls.length).toBe(usual);
    focus.mockRestore();
  });

  it('PROP-A05-F01 setSortMode, getSortMode and getResolvedDescriptors too', async () => {
    const { grid } = await open({});
    const told = vi.fn();
    grid.addEventListener('war-sort-mode-change', (event) => {
      told((event as CustomEvent<{ source: string }>).detail.source);
    });
    await call(grid, 'setSortMode', 'alphabetical', 'toolbar');
    expect(told).toHaveBeenCalledExactlyOnceWith('api');
    expect(call(grid, 'getSortMode', 'declaration')).toBe(grid.getSortMode());
    const text = () => 'other';
    expect(call(grid, 'getResolvedDescriptors', text, 'es')).toEqual(
      grid.getResolvedDescriptors(),
    );
  });
});

describe('war-property-grid: paths asked before the next draw', () => {
  const openTwo = async (props: Partial<WarPropertyGrid> = {}) => {
    const value = { a: 1, b: 2 };
    const grid = await createGrid({
      value,
      updateStrategy: 'mutate',
      descriptors: {
        a: { type: 'number', defaultValue: 1 },
        b: { type: 'number', defaultValue: 2 },
      },
      ...props,
    });
    await grid.updateComplete;
    return { grid, value };
  };

  it('PROP-A15-F03 lists a value just set', async () => {
    const { grid } = await openTwo();
    const done = grid.setValue('a', 5);
    expect(grid.isNonDefault('a')).toBe(true);
    expect(grid.getDirtyPaths()).toEqual([['a']]);
    expect(grid.getNonDefaultPaths()).toEqual([['a']]);
    await done;
  });

  it('PROP-A15-F03 lists a value changed from outside', async () => {
    const { grid, value } = await openTwo();
    await grid.setValue('a', 5);
    await grid.updateComplete;
    value.b = 9;
    expect(grid.isNonDefault('b')).toBe(true);
    expect(grid.getDirtyPaths()).toEqual([['a'], ['b']]);
    expect(grid.getNonDefaultPaths()).toEqual([['a'], ['b']]);
  });

  it('PROP-A15-F03 agrees about a hidden row that is shown', async () => {
    const { grid } = await openTwo({
      showHiddenProperties: true,
      value: { a: 7, b: 2 },
      descriptors: {
        a: { type: 'number', defaultValue: 1, hidden: true },
        b: { type: 'number', defaultValue: 2 },
      },
    });
    const listed = grid.getNonDefaultPaths({ format: 'dot' }).includes('a');
    expect(grid.isNonDefault('a')).toBe(listed);
  });
});
