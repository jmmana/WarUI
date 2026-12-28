import { afterEach, describe, expect, it } from 'vitest';
import { createGrid, getRow } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const getRows = (grid: WarPropertyGrid) =>
  grid.shadowRoot!.querySelectorAll('[part~="row"][data-row]');

describe('war-property-grid: a list as the edited value', () => {
  it('a list of objects draws a row per item', async () => {
    const value = [{ a: 1 }, { a: 2 }];
    const grid = await createGrid({ value, updateStrategy: 'mutate' });
    expect(getRows(grid)).toHaveLength(2);
    expect(await grid.setValue('1.a', 5)).toBe(true);
    expect(value).toEqual([{ a: 1 }, { a: 5 }]);
    expect(grid.getChanges()).toEqual({ 1: { a: 5 } });
  });

  it('a list of numbers draws a row per item', async () => {
    const value = [1, 2];
    const grid = await createGrid({ value, updateStrategy: 'mutate' });
    expect(getRows(grid)).toHaveLength(2);
    expect(getRow(grid, '0').querySelector('input')!.value).toBe('1');
    expect(await grid.applyPatch({ 0: 7 })).toBe(true);
    expect(value).toEqual([7, 2]);
    const add = [{ op: 'add', path: '/-', value: 3 }];
    expect(await grid.applyPatch(add)).toBe(false);
    expect(value).toEqual([7, 2]);
  });
});
