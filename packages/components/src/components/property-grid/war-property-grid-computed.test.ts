import { afterEach, describe, expect, it } from 'vitest';
import { createGrid, getRow } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

type Box = { preset: string; padding: number };

const padding = {
  type: 'number' as const,
  dependsOn: ['preset'],
  defaultValue: (box: object, _: unknown, context?: unknown) =>
    ((box as Box).preset === 'compact' ? 4 : 12) + Number(context ?? 0),
};

const open = async (props: Partial<WarPropertyGrid> = {}) => {
  const value = { preset: 'compact', padding: 4 };
  const grid = await createGrid({
    value,
    descriptors: {
      padding,
      preset: { type: 'string', defaultValue: 'compact' },
    },
    updateStrategy: 'mutate',
    highlightNonDefault: true,
    ...props,
  });
  await grid.updateComplete;
  return { grid, value };
};

const listen = (grid: WarPropertyGrid) => {
  const paths: string[][] = [];
  grid.addEventListener('war-defaults-change', (event) => {
    paths.push((event as CustomEvent<{ paths: string[] }>).detail.paths);
  });
  return paths;
};

const settle = async (grid: WarPropertyGrid) => {
  await grid.updateComplete;
  await new Promise((done) => setTimeout(done));
};

describe('war-property-grid: computed defaults', () => {
  it('PROP-A15-F13 follows the property it depends on', async () => {
    const { grid, value } = await open();
    const paths = listen(grid);
    expect(grid.isNonDefault('padding')).toBe(false);
    await grid.setValue('preset', 'roomy');
    await settle(grid);
    expect(grid.isNonDefault('padding')).toBe(true);
    expect(paths).toEqual([['padding']]);
    await grid.resetToDefault('padding');
    expect(value.padding).toBe(12);
  });

  it('PROP-A15-F13 reads `defaultContext`, and follows it', async () => {
    const { grid } = await open({ defaultContext: 0 });
    const paths = listen(grid);
    grid.defaultContext = 1;
    await settle(grid);
    expect(grid.getDefaultValue('padding')).toBe(5);
    expect(getRow(grid, 'padding')).toBeTruthy();
    expect(paths).toEqual([['padding']]);
  });

  it('PROP-A15-F13 `refreshDefaults` reads outside data again', async () => {
    let base = 4;
    const { grid } = await open({
      descriptors: {
        padding: {
          dependsOn: [],
          defaultValue: (data: object) => data && base,
        },
      },
    });
    const paths = listen(grid);
    base = 6;
    grid.refreshDefaults();
    await settle(grid);
    expect(grid.getDefaultValue('padding')).toBe(6);
    expect(grid.isNonDefault('padding')).toBe(true);
    expect(paths).toEqual([['padding']]);
  });

  it('PROP-A15-F13 resetting all uses the defaults after the reset', async () => {
    const { grid, value } = await open();
    await grid.setValue('preset', 'roomy');
    await grid.setValue('padding', 20);
    await grid.resetAll({ target: 'default' });
    expect(value).toEqual({ preset: 'compact', padding: 4 });
    expect(grid.getNonDefaultPaths()).toEqual([]);
  });

  it.each([
    ['another', 'Space', 12],
    ['the same', 'Look', 4],
  ])(
    'PROP-A15-F13 a category reset, with padding in %s category',
    async (_, category, expected) => {
      const value = { preset: 'roomy', padding: 12 };
      const grid = await createGrid({
        value,
        descriptors: {
          preset: { category: 'Look', defaultValue: 'compact' },
          padding: { ...padding, category },
        },
        updateStrategy: 'mutate',
        groupByCategory: true,
      });
      const paths: string[] = [];
      grid.addEventListener('war-category-reset', (event) => {
        paths.push(...(event as CustomEvent<{ paths: string[] }>).detail.paths);
      });
      await grid.resetCategory('Look');
      expect(value).toEqual({ preset: 'compact', padding: expected });
      expect(paths).toEqual(
        category === 'Look' ? ['preset', 'padding'] : ['preset'],
      );
    },
  );

  it('PROP-A15-F13 a default that returns a promise is an error', async () => {
    const codes: string[] = [];
    const grid = await createGrid({
      value: { a: 1 },
      descriptors: {
        a: { defaultValue: (data: object) => Promise.resolve(data) },
      },
    });
    grid.addEventListener('war-descriptor-diagnostics', (event) => {
      const { detail } = event as CustomEvent<{
        diagnostics: { code: string }[];
      }>;
      codes.push(...detail.diagnostics.map((one) => one.code));
    });
    grid.refreshDefaults();
    await settle(grid);
    expect(grid.getDefaultValue('a')).toBeUndefined();
    expect(codes).toContain('WPG-D013');
  });
});
