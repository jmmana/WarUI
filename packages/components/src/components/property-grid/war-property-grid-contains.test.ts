import { afterEach, describe, expect, it } from 'vitest';
import { createGrid, getRow } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const open = async (props: Partial<WarPropertyGrid> = {}) => {
  const create = () => ({
    border: { top: { width: 1 }, style: 'solid' },
    lines: ['a'],
  });
  const value = create();
  const grid = await createGrid({
    value,
    descriptors: {
      border: {
        properties: {
          top: { properties: { width: { defaultValue: 1 } } },
          style: { defaultValue: 'solid' },
        },
      },
    },
    updateStrategy: 'mutate',
    highlightNonDefault: true,
    propagateModifiedState: true,
    ...props,
  });
  await grid.updateComplete;
  return { grid, value };
};

const getMark = (grid: WarPropertyGrid, path: string) =>
  getRow(grid, path).querySelector('[part="contains"]');

const getText = (grid: WarPropertyGrid, path: string) =>
  getRow(grid, path).textContent.replace(/\s+/g, ' ');

describe('war-property-grid: modified state of parents', () => {
  it('PROP-A15-F14 a closed parent says what it holds', async () => {
    const { grid } = await open();
    expect(getMark(grid, 'border')).toBeNull();
    await grid.setValue('border.top.width', 2);
    await grid.setValue('border.style', 'dashed');
    await grid.updateComplete;
    expect(getMark(grid, 'border')).not.toBeNull();
    expect(getText(grid, 'border')).toContain('contains 2 modified properties');
    const label = getRow(grid, 'border').querySelector('.label')!;
    expect(label.classList.contains('war-pg-dirty')).toBe(false);
  });

  it('PROP-A15-F14 a parent written as a whole is itself modified', async () => {
    const { grid } = await open();
    await grid.setValue('border', { top: { width: 3 }, style: 'solid' });
    await grid.updateComplete;
    expect(getMark(grid, 'border')).toBeNull();
    const label = getRow(grid, 'border').querySelector('.label')!;
    expect(label.classList.contains('war-pg-dirty')).toBe(true);
  });

  it('PROP-A15-F14 off, a parent keeps the usual marks', async () => {
    const { grid } = await open({ propagateModifiedState: false });
    await grid.setValue('border.style', 'dashed');
    await grid.updateComplete;
    expect(getMark(grid, 'border')).toBeNull();
  });

  it('PROP-A15-F14 a deep reset clears the whole subtree', async () => {
    const { grid, value } = await open();
    await grid.setValue('border.top.width', 2);
    await grid.setValue('border.style', 'dashed');
    expect(await grid.resetToDefault('border')).toBe(false);
    expect(await grid.resetToDefault('border', { deep: true })).toBe(true);
    expect(value.border).toEqual({ top: { width: 1 }, style: 'solid' });
    await grid.updateComplete;
    expect(getMark(grid, 'border')).toBeNull();
    await grid.undo();
    expect(value.border).toEqual({ top: { width: 2 }, style: 'dashed' });
  });

  it('PROP-A15-F14 a deep reset of a path that is not there', async () => {
    const { grid } = await open();
    expect(await grid.resetToDefault('nope', { deep: true })).toBe(false);
  });

  it('PROP-A15-F14 undo and redo bring the mark back', async () => {
    const { grid } = await open();
    await grid.setValue('border.style', 'dashed', { record: true });
    const whole = { top: { width: 3 }, style: 'dashed' };
    await grid.setValue('border', whole, { record: true });
    await grid.updateComplete;
    expect(getMark(grid, 'border')).toBeNull();
    await grid.undo();
    await grid.updateComplete;
    expect(getMark(grid, 'border')).not.toBeNull();
    await grid.redo();
    await grid.updateComplete;
    expect(getMark(grid, 'border')).toBeNull();
  });

  it('PROP-A15-F14 dirty paths with their ancestors', async () => {
    const { grid } = await open();
    await grid.setValue('border.top.width', 2);
    expect(
      grid.getDirtyPaths({ format: 'dot', includeAncestors: true }),
    ).toEqual(['border', 'border.top', 'border.top.width']);
    expect(grid.getDirtyPaths({ format: 'dot' })).toEqual(['border.top.width']);
  });
});
