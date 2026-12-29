import { afterEach, describe, expect, it } from 'vitest';
import '../../index.js';
import { createGrid } from './property-grid-test-utils.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const settle = async (grid: WarPropertyGrid) => {
  await grid.updateComplete;
  await new Promise((done) => setTimeout(done, 20));
  await grid.updateComplete;
};

const getRows = (grid: WarPropertyGrid) =>
  [...grid.renderRoot.querySelectorAll('[data-row]')].map((row) =>
    row.getAttribute('data-row'),
  );

describe('category reset (PROP-A15-F07)', () => {
  it('reports read-only and no-default properties, changed or not', async () => {
    const grid = await createGrid({
      updateStrategy: 'mutate',
      value: { a: 2, b: 2, r: 1 },
      descriptors: {
        a: { category: 'Type', defaultValue: 1 },
        b: { category: 'Type' },
        r: { category: 'Type', defaultValue: 1, readOnly: true },
      },
    });
    await grid.resetCategory('Type');
    expect(grid.getResetResult()?.skipped).toEqual(['b', 'r']);
    expect(grid.value).toEqual({ a: 1, b: 2, r: 1 });
  });
});

describe('the changed-rows filter after a reload (PROP-A15-F09)', () => {
  it('drops the row it kept once the focus is elsewhere', async () => {
    const grid = await createGrid({
      updateStrategy: 'mutate',
      value: { plain: 1, other: 1 },
    });
    await grid.setValue('plain', 2);
    await grid.setModifiedFilter('dirty');
    await settle(grid);
    grid.renderRoot.querySelector<HTMLElement>('[data-row]')!.focus();
    await grid.revertToOriginal('plain');
    await settle(grid);
    expect(getRows(grid)).toEqual(['["plain"]']);
    const outside = document.body.appendChild(document.createElement('button'));
    outside.focus();
    grid.value = { plain: 1, other: 1 };
    await settle(grid);
    expect(getRows(grid)).toEqual([]);
  });
});
